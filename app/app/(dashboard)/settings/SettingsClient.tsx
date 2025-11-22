'use client';

import { Workspace, UserWorkspace, User, Bot } from "@prisma/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WorkspaceSettings from "./WorkspaceSettings";
import MembersManagement from "./MembersManagement";
import WidgetCustomization from "./WidgetCustomization";

interface UserWorkspaceWithUser extends UserWorkspace {
    user: User;
}

interface SettingsClientProps {
  workspace: Workspace;
  userWorkspaces: UserWorkspaceWithUser[];
  bots: Bot[];
}

export default function SettingsClient({ workspace, userWorkspaces, bots }: SettingsClientProps) {
  return (
    <Tabs defaultValue="general" className="w-full">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
        <TabsTrigger value="widget">Widget Appearance</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="mt-6">
        <WorkspaceSettings workspace={workspace} />
      </TabsContent>
      <TabsContent value="members" className="mt-6">
        <MembersManagement 
            workspaceId={workspace.id} 
            initialMembers={userWorkspaces}
        />
      </TabsContent>
      <TabsContent value="widget" className="mt-6">
        <WidgetCustomization bots={bots} />
      </TabsContent>
    </Tabs>
  );
}