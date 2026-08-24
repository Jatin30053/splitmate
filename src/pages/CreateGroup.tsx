import { useNavigate } from "react-router-dom";
import { TopBar } from "@/components/layout/TopBar";
import { GroupForm } from "@/components/common/GroupForm";
import { useAppStore } from "@/store/useAppStore";

export function CreateGroup() {
  const navigate = useNavigate();
  const { groups, createGroup } = useAppStore();

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title="Create Group" showBack />
      <div className="px-4 pt-4">
        <GroupForm
          submitLabel="Create Group"
          existingNames={groups.map((g) => g.name)}
          onSubmit={async (values) => {
            const group = await createGroup(values);
            navigate(`/groups/${group.id}`, { replace: true });
          }}
        />
      </div>
    </div>
  );
}
