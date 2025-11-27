"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, MessageCircle, Save, Trash2, Loader2, Plus, Pencil, XCircle } from "lucide-react";
import { getAppSettings, saveAppSettings, WahaSession } from "@/utils/appSettingsStore";
import { showSuccess, showError } from "@/utils/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const uuid = () => {
  if ("crypto" in window && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const SetupPage: React.FC = () => {
  const [wahaBaseUrl, setWahaBaseUrl] = React.useState<string>("");
  const [wahaApiKey, setWahaApiKey] = React.useState<string>("");
  const [wahaSessions, setWahaSessions] = React.useState<WahaSession[]>([]);

  const [newSessionName, setNewSessionName] = React.useState<string>("");
  const [newSessionPhoneNumber, setNewSessionPhoneNumber] = React.useState<string>("");

  const [editingSession, setEditingSession] = React.useState<WahaSession | null>(null);
  const [editSessionName, setEditSessionName] = React.useState<string>("");
  const [editSessionPhoneNumber, setEditSessionPhoneNumber] = React.useState<string>("");
  const [isEditSessionDialogOpen, setIsEditSessionDialogOpen] = React.useState(false);

  const [sessionToDelete, setSessionToDelete] = React.useState<WahaSession | null>(null);
  const [isDeleteSessionAlertOpen, setIsDeleteSessionAlertOpen] = React.useState(false);

  const [loadingSettings, setLoadingSettings] = React.useState(true);
  const [savingSettings, setSavingSettings] = React.useState(false);
  const [clearingSettings, setClearingSettings] = React.useState(false);

  const loadWahaSettings = React.useCallback(async () => {
    setLoadingSettings(true);
    try {
      const s = await getAppSettings();
      setWahaBaseUrl(s.wahaBaseUrl || "");
      setWahaApiKey(s.wahaApiKey || "");
      setWahaSessions(s.wahaSessions || []);
    } catch (error) {
      console.error("Failed to load WAHA settings:", error);
      showError("Failed to load WAHA settings.");
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  React.useEffect(() => {
    loadWahaSettings();
  }, [loadWahaSettings]);

  const handleSaveWahaSettings = async () => {
    setSavingSettings(true);
    try {
      const currentSettings = await getAppSettings();
      await saveAppSettings({
        ...currentSettings,
        wahaBaseUrl: wahaBaseUrl.trim(),
        wahaApiKey: wahaApiKey.trim(),
        wahaSessions: wahaSessions,
      });
      showSuccess("WAHA API settings saved successfully.");
      await loadWahaSettings();
    } catch (error) {
      showError("Failed to save WAHA API settings.");
      console.error("Error saving WAHA API settings:", error);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleClearWahaSettings = async () => {
    setClearingSettings(true);
    try {
      await saveAppSettings({
        allowStockBelowCost: true, // Reset to default
        dontSellBelowCost: false, // Reset to default
        slipMessage1: "",
        slipMessage2: "",
        slipMessage3: "",
        wahaBaseUrl: "",
        wahaApiKey: "",
        wahaSessions: [],
      });
      showSuccess("WAHA API settings cleared.");
      await loadWahaSettings();
    } catch (error) {
      showError("Failed to clear WAHA API settings.");
      console.error("Error clearing WAHA API settings:", error);
    } finally {
      setClearingSettings(false);
    }
  };

  const handleAddSession = () => {
    const trimmedName = newSessionName.trim();
    const trimmedPhone = newSessionPhoneNumber.trim();

    if (!trimmedName || !trimmedPhone) {
      showError("Session name and phone number are required.");
      return;
    }
    if (wahaSessions.some(s => s.name.toLowerCase() === trimmedName.toLowerCase())) {
      showError("A session with this name already exists.");
      return;
    }

    const newSession: WahaSession = {
      id: uuid(),
      name: trimmedName,
      phoneNumber: trimmedPhone,
    };
    setWahaSessions(prev => [...prev, newSession]);
    setNewSessionName("");
    setNewSessionPhoneNumber("");
    showSuccess("Session added. Remember to save settings.");
  };

  const openEditSessionDialog = (session: WahaSession) => {
    setEditingSession(session);
    setEditSessionName(session.name);
    setEditSessionPhoneNumber(session.phoneNumber);
    setIsEditSessionDialogOpen(true);
  };

  const handleUpdateSession = () => {
    if (!editingSession) return;

    const trimmedName = editSessionName.trim();
    const trimmedPhone = editSessionPhoneNumber.trim();

    if (!trimmedName || !trimmedPhone) {
      showError("Session name and phone number are required.");
      return;
    }
    if (wahaSessions.some(s => s.id !== editingSession.id && s.name.toLowerCase() === trimmedName.toLowerCase())) {
      showError("Another session with this name already exists.");
      return;
    }

    setWahaSessions(prev =>
      prev.map(s =>
        s.id === editingSession.id
          ? { ...s, name: trimmedName, phoneNumber: trimmedPhone }
          : s
      )
    );
    setIsEditSessionDialogOpen(false);
    setEditingSession(null);
    showSuccess("Session updated. Remember to save settings.");
  };

  const openDeleteSessionAlert = (session: WahaSession) => {
    setSessionToDelete(session);
    setIsDeleteSessionAlertOpen(true);
  };

  const handleDeleteSession = () => {
    if (!sessionToDelete) return;
    setWahaSessions(prev => prev.filter(s => s.id !== sessionToDelete.id));
    setIsDeleteSessionAlertOpen(false);
    setSessionToDelete(null);
    showSuccess("Session deleted. Remember to save settings.");
  };

  if (loadingSettings) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-full mx-auto p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Settings className="h-6 w-6 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold">Setup</h1>
            <p className="text-muted-foreground">
              Configure initial application settings and integrations.
            </p>
          </div>
        </div>

        <Card className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <CardHeader className="p-0 pb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <MessageCircle className="size-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-xl font-semibold text-gray-900">
                  WAHA API Settings
                </CardTitle>
                <CardDescription>
                  Configure your WAHA API integration details for sending WhatsApp messages.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="waha-base-url" className="text-sm font-medium text-gray-700">
                  Base URL
                </Label>
                <Input
                  id="waha-base-url"
                  placeholder="e.g., https://api.waha.dev"
                  value={wahaBaseUrl}
                  onChange={(e) => setWahaBaseUrl(e.target.value)}
                  className="border-gray-300 focus:border-green-500"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="waha-api-key" className="text-sm font-medium text-gray-700">
                  API Key
                </Label>
                <Input
                  id="waha-api-key"
                  type="password"
                  placeholder="Your WAHA API Key"
                  value={wahaApiKey}
                  onChange={(e) => setWahaApiKey(e.target.value)}
                  className="border-gray-300 focus:border-green-500"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">WAHA Sessions</h3>
              <p className="text-sm text-muted-foreground">
                Define multiple WAHA sessions, each with a unique name and associated phone number.
              </p>

              {/* Add New Session */}
              <div className="rounded-md border p-3 space-y-2 bg-gray-50">
                <div className="text-sm font-medium">Add New Session</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="new-session-name">Session Name</Label>
                    <Input
                      id="new-session-name"
                      placeholder="e.g., Main Session"
                      value={newSessionName}
                      onChange={(e) => setNewSessionName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="new-session-phone">Phone Number (with country code)</Label>
                    <Input
                      id="new-session-phone"
                      placeholder="e.g., 27821234567"
                      value={newSessionPhoneNumber}
                      onChange={(e) => setNewSessionPhoneNumber(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleAddSession} disabled={!newSessionName.trim() || !newSessionPhoneNumber.trim()}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Session
                  </Button>
                </div>
              </div>

              {/* List Existing Sessions */}
              {wahaSessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No WAHA sessions configured yet.
                </div>
              ) : (
                <div className="rounded-md border">
                  <ul className="divide-y">
                    {wahaSessions.map((session) => (
                      <li key={session.id} className="flex items-center justify-between p-3 hover:bg-gray-50">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{session.name}</div>
                          <div className="text-sm text-muted-foreground font-mono truncate">{session.phoneNumber}</div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button variant="outline" size="sm" onClick={() => openEditSessionDialog(session)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => openDeleteSessionAlert(session)}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex gap-3 justify-end pt-6 px-0">
            <Button
              variant="outline"
              onClick={handleClearWahaSettings}
              disabled={clearingSettings || savingSettings}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              {clearingSettings ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="size-4 mr-2" />}
              Clear All WAHA Settings
            </Button>
            <Button
              onClick={handleSaveWahaSettings}
              disabled={savingSettings || clearingSettings || !wahaBaseUrl.trim() || !wahaApiKey.trim()}
              className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
            >
              {savingSettings ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="size-4" />}
              Save All WAHA Settings
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Edit Session Dialog */}
      <Dialog open={isEditSessionDialogOpen} onOpenChange={setIsEditSessionDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit WAHA Session</DialogTitle>
            <CardDescription>Update the name and phone number for this session.</CardDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-session-name">Session Name</Label>
              <Input
                id="edit-session-name"
                value={editSessionName}
                onChange={(e) => setEditSessionName(e.target.value)}
                placeholder="Session Name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-session-phone">Phone Number</Label>
              <Input
                id="edit-session-phone"
                value={editSessionPhoneNumber}
                onChange={(e) => setEditSessionPhoneNumber(e.target.value)}
                placeholder="Phone Number"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditSessionDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateSession} disabled={!editSessionName.trim() || !editSessionPhoneNumber.trim()}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Session Alert */}
      <AlertDialog open={isDeleteSessionAlertOpen} onOpenChange={setIsDeleteSessionAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the WAHA session "
              {sessionToDelete?.name}" and its associated phone number.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSession}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SetupPage;