import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('Edge Function: Request received.');
  if (req.method === 'OPTIONS') {
    console.log('Edge Function: Handling OPTIONS request.');
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    console.log('Edge Function: Supabase client created.');

    const { message, contacts, attachments, wahaSettings } = await req.json();
    console.log('Edge Function: Request body parsed.');

    if (!message && (!attachments || attachments.length === 0)) {
      console.error('Edge Function: Validation failed - Message or attachments are required.');
      return new Response(JSON.stringify({ error: 'Message or attachments are required.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    if (!Array.isArray(contacts) || contacts.length === 0) {
      console.error('Edge Function: Validation failed - Contacts array is required and cannot be empty.');
      return new Response(JSON.stringify({ error: 'Contacts array is required.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    // Validate wahaSettings directly from the request body
    if (!wahaSettings || !wahaSettings.baseUrl || !wahaSettings.apiKey || !wahaSettings.sessionName || !wahaSettings.phoneNumber) {
      console.error('Edge Function: Validation failed - WhatsApp API settings (baseUrl, apiKey, sessionName, phoneNumber) are required in wahaSettings.');
      return new Response(JSON.stringify({ error: 'WhatsApp API settings (baseUrl, apiKey, sessionName, phoneNumber) are required.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    console.log(`Edge Function: Initiating broadcast to ${contacts.length} contacts using WAHA API.`);
    console.log(`Edge Function: Message: ${message ? message.substring(0, 50) + '...' : '[No message]'}`);
    console.log(`Edge Function: Attachments count: ${attachments ? attachments.length : 0}`);
    console.log(`Edge Function: WAHA Base URL: ${wahaSettings.baseUrl}`);
    console.log(`Edge Function: WAHA Session Name: ${wahaSettings.sessionName}`);
    console.log(`Edge Function: WAHA Phone Number: ${wahaSettings.phoneNumber}`);

    const successfulSends: string[] = [];
    const failedSends: { phone: string; error: string }[] = [];

    for (const contact of contacts) {
      try {
        const chatId = `${contact.phone}@c.us`;
        let currentMessage = message;

        if (attachments && attachments.length > 0) {
          for (let i = 0; i < attachments.length; i++) {
            const attachment = attachments[i];
            const isImage = attachment.type.startsWith('image/');
            const isVideo = attachment.type.startsWith('video/');
            
            let wahaApiUrl = `${wahaSettings.baseUrl}/api/sendFile`;
            let payload: any = {
              session: wahaSettings.sessionName,
              chatId: chatId,
              filename: attachment.name,
              contentType: attachment.type,
              content: attachment.data,
            };

            if (isImage) {
              wahaApiUrl = `${wahaSettings.baseUrl}/api/sendImage`;
              payload = {
                session: wahaSettings.sessionName,
                chatId: chatId,
                image: attachment.data,
                caption: i === 0 ? currentMessage : undefined,
              };
            } else if (isVideo) {
              wahaApiUrl = `${wahaSettings.baseUrl}/api/sendVideo`;
              payload = {
                session: wahaSettings.sessionName,
                chatId: chatId,
                video: attachment.data,
                caption: i === 0 ? currentMessage : undefined,
              };
            } else {
              payload.caption = i === 0 ? currentMessage : undefined;
            }

            console.log(`Edge Function: Sending attachment ${attachment.name} to ${contact.phone} via ${wahaApiUrl}`);
            const response = await fetch(wahaApiUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': wahaSettings.apiKey,
              },
              body: JSON.stringify(payload),
            });

            const responseData = await response.json();
            console.log(`Edge Function: WAHA API response for attachment to ${contact.phone}:`, JSON.stringify(responseData));

            if (!response.ok || responseData.result !== 'success') {
              const errorMessage = responseData.message || responseData.error || `WAHA API error sending ${attachment.name}`;
              console.error(`Edge Function: WAHA API reported error for attachment to ${contact.phone}:`, errorMessage, JSON.stringify(responseData));
              throw new Error(errorMessage);
            }
            
            if (i === 0 && currentMessage) {
              currentMessage = ''; 
            }
          }
        }

        if (currentMessage) {
          const wahaApiUrl = `${wahaSettings.baseUrl}/api/sendText`;
          const payload = {
            session: wahaSettings.sessionName,
            chatId: chatId,
            text: currentMessage,
          };

          console.log(`Edge Function: Sending text message to ${contact.phone} via ${wahaApiUrl}`);
          const response = await fetch(wahaApiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Api-Key': wahaSettings.apiKey,
            },
            body: JSON.stringify(payload),
          });

          const responseData = await response.json();
          console.log(`Edge Function: WAHA API response for text to ${contact.phone}:`, JSON.stringify(responseData));

          if (!response.ok || responseData.result !== 'success') {
            const errorMessage = responseData.message || responseData.error || 'WAHA API error sending text message';
            console.error(`Edge Function: WAHA API reported error for text to ${contact.phone}:`, errorMessage, JSON.stringify(responseData));
            throw new Error(errorMessage);
          }
        }
        
        successfulSends.push(contact.phone);

      } catch (apiError: any) {
        failedSends.push({ phone: contact.phone, error: apiError.message || 'Network or API call failed' });
        console.error(`Edge Function: Error sending to ${contact.phone}: ${apiError.message}`);
      }
    }

    console.log(`Edge Function: Broadcast completed. Successful: ${successfulSends.length}, Failed: ${failedSends.length}`);

    return new Response(JSON.stringify({
      message: 'Broadcast initiated successfully.',
      successfulSends: successfulSends.length,
      failedSends: failedSends.length,
      details: { successfulSends, failedSends },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    console.error('Edge Function: Uncaught error in broadcast-whatsapp function:', error.message, error.stack);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});