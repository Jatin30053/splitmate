import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, UserPlus, Check } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { GROUP_ICON_MAP } from "@/utils/iconMap";
import { colorFromString, initialsFromName } from "@/utils/format";
import { GROUP_COLORS, GROUP_ICONS, type Group, type GroupIcon } from "@/types";
import { cn } from "@/utils/cn";

const groupSchema = z.object({
  name: z.string().min(2, "Group name must be at least 2 characters").max(50),
  description: z.string().max(140).optional(),
  category: z.string().min(1, "Pick a category"),
});

type GroupFormValues = z.infer<typeof groupSchema>;

const CATEGORIES = ["Housing", "Travel", "Food", "Events", "Academics", "Other"];

interface GroupFormProps {
  initial?: Group;
  onSubmit: (values: {
    name: string;
    description?: string;
    category: string;
    icon: GroupIcon;
    color: string;
    memberIds: string[];
  }) => void;
  submitLabel: string;
  existingNames: string[];
}

export function GroupForm({ initial, onSubmit, submitLabel, existingNames }: GroupFormProps) {
  const { members, addMember } = useAppStore();
  const [icon, setIcon] = useState<GroupIcon>(initial?.icon ?? "Users");
  const [color, setColor] = useState<string>(initial?.color ?? GROUP_COLORS[0]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(
    initial?.memberIds ?? ["you"]
  );
  const [newMemberName, setNewMemberName] = useState("");
  const [duplicateError, setDuplicateError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GroupFormValues>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      name: initial?.name ?? "",
      description: initial?.description ?? "",
      category: initial?.category ?? CATEGORIES[0],
    },
  });

  function toggleMember(id: string) {
    setSelectedMemberIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  }

  async function handleAddNewMember() {
    const name = newMemberName.trim();
    if (!name) return;
    const member = await addMember({
      name,
      avatarInitials: initialsFromName(name),
      avatarColor: colorFromString(name),
    });
    setSelectedMemberIds((prev) => [...prev, member.id]);
    setNewMemberName("");
  }

  function submit(values: GroupFormValues) {
    const normalizedName = values.name.trim().toLowerCase();
    const isDuplicate = existingNames
      .filter((n) => n.toLowerCase() !== initial?.name?.toLowerCase())
      .some((n) => n.toLowerCase() === normalizedName);
    if (isDuplicate) {
      setDuplicateError("A group with this name already exists.");
      return;
    }
    setDuplicateError("");
    if (selectedMemberIds.length < 1) return;
    onSubmit({ ...values, icon, color, memberIds: selectedMemberIds });
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
      <div className="flex justify-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-md"
          style={{ backgroundColor: color }}
        >
          {(() => {
            const Icon = GROUP_ICON_MAP[icon];
            return <Icon className="h-10 w-10" />;
          })()}
        </div>
      </div>

      <div>
        <Label>Group Name</Label>
        <Input placeholder="e.g. Hostel Flatmates" {...register("name")} />
        {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
        {duplicateError && <p className="mt-1 text-xs text-destructive">{duplicateError}</p>}
      </div>

      <div>
        <Label>Description (optional)</Label>
        <Textarea placeholder="What's this group for?" {...register("description")} />
      </div>

      <div>
        <Label>Category</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <label key={cat}>
              <input type="radio" value={cat} {...register("category")} className="peer sr-only" />
              <span className="cursor-pointer rounded-full border border-border px-3.5 py-1.5 text-xs font-medium peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <Label>Icon</Label>
        <div className="flex flex-wrap gap-2">
          {GROUP_ICONS.map((iconName) => {
            const Icon = GROUP_ICON_MAP[iconName];
            return (
              <button
                type="button"
                key={iconName}
                onClick={() => setIcon(iconName)}
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl border border-border",
                  icon === iconName && "border-primary bg-primary/10 text-primary"
                )}
              >
                <Icon className="h-5 w-5" />
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label>Color</Label>
        <div className="flex flex-wrap gap-2">
          {GROUP_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              className={cn(
                "h-9 w-9 rounded-full border-2 transition-transform",
                color === c ? "scale-110 border-foreground" : "border-transparent"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div>
        <Label>Members ({selectedMemberIds.length})</Label>
        <div className="flex flex-col gap-2">
          {members.map((m) => {
            const selected = selectedMemberIds.includes(m.id);
            return (
              <button
                type="button"
                key={m.id}
                onClick={() => (m.isYou ? null : toggleMember(m.id))}
                disabled={m.isYou}
                className={cn(
                  "flex items-center gap-3 rounded-xl border border-border p-2.5 text-left",
                  selected && "border-primary bg-primary/5"
                )}
              >
                <Avatar initials={m.avatarInitials} color={m.avatarColor} size="sm" />
                <span className="flex-1 text-sm font-medium">{m.isYou ? "You" : m.name}</span>
                {selected && <Check className="h-4 w-4 text-primary" />}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-2">
          <Input
            placeholder="Add new member name"
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddNewMember();
              }
            }}
          />
          <Button type="button" variant="outline" size="icon" onClick={handleAddNewMember}>
            <UserPlus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Button type="submit" size="lg" className="mt-2">
        {submitLabel}
      </Button>
    </form>
  );
}
