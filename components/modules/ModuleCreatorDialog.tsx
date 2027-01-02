"use client";

import Image from "next/image";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { COVER_IMAGE_OPTIONS, slugifyKey } from "@/lib/formats";
import { MODULE_ACCENT_OPTIONS } from "@/lib/module-accent";
import { MODULE_ICON_OPTIONS } from "@/lib/module-icons";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";
import type {
  ModuleAccentKey,
  ModuleDefinition,
  ModuleIconKey,
  User,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function ModuleCreatorDialog({
  open,
  onOpenChange,
  actor,
  editingModule,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actor: User;
  editingModule?: ModuleDefinition | null;
  onSaved?: (mod: ModuleDefinition) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <ModuleCreatorForm
          key={editingModule?.id ?? "new-module"}
          actor={actor}
          editingModule={editingModule}
          onClose={() => onOpenChange(false)}
          onSaved={onSaved}
        />
      ) : null}
    </Dialog>
  );
}

function ModuleCreatorForm({
  actor,
  editingModule,
  onClose,
  onSaved,
}: {
  actor: User;
  editingModule?: ModuleDefinition | null;
  onClose: () => void;
  onSaved?: (mod: ModuleDefinition) => void;
}) {
  const { createModule, updateModule } = usePortalStore();
  const { notify } = useToast();

  const [name, setName] = useState(() => editingModule?.name ?? "");
  const [slug, setSlug] = useState(() => editingModule?.id ?? "");
  const [slugEdited, setSlugEdited] = useState(() => Boolean(editingModule));
  const [focus, setFocus] = useState(() => editingModule?.focus ?? "");
  const [tagline, setTagline] = useState(() => editingModule?.tagline ?? "");
  const [blurb, setBlurb] = useState(() => editingModule?.blurb ?? "");
  const [accentKey, setAccentKey] = useState<ModuleAccentKey>(
    () => editingModule?.accentKey ?? "teal",
  );
  const [iconKey, setIconKey] = useState<ModuleIconKey>(
    () => editingModule?.iconKey ?? "leaf",
  );
  const [image, setImage] = useState<string>(
    () => editingModule?.image ?? "/images/bamboo.jpg",
  );
  const [checklist, setChecklist] = useState<string[]>(() =>
    editingModule?.checklist.length
      ? editingModule.checklist
      : [
          "Verify all required fields against field registers before submitting.",
          "Attach supporting photographs or maps wherever applicable.",
        ],
  );
  const [error, setError] = useState("");

  function handleSave() {
    if (!name.trim()) {
      setError("Module name is required.");
      return;
    }
    const cleanChecklist = checklist.map((c) => c.trim()).filter(Boolean);
    const payload = {
      name: name.trim(),
      focus: focus.trim() || "Custom division",
      tagline:
        tagline.trim() ||
        blurb.trim() ||
        "Configurable monitoring module and field input forms",
      blurb:
        blurb.trim() ||
        tagline.trim() ||
        "Custom functional module created by State headquarters.",
      accentKey,
      iconKey,
      image,
      checklist: cleanChecklist.length
        ? cleanChecklist
        : ["Verify field figures before submission."],
    };

    if (editingModule) {
      updateModule(editingModule.id, payload, actor);
      const updated = { ...editingModule, ...payload };
      notify({
        title: "Module updated",
        description: `${updated.name} configuration saved.`,
      });
      onSaved?.(updated);
    } else {
      const created = createModule(
        {
          id: slugEdited ? slug : slugifyKey(name, "module"),
          ...payload,
        },
        actor,
      );
      notify({
        title: "New module created",
        description: `${created.name} is now available across the portal and schemes.`,
      });
      onSaved?.(created);
    }
    onClose();
  }

  return (
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="display text-xl">
            {editingModule ? `Edit module · ${editingModule.name}` : "Create new module"}
          </DialogTitle>
          <DialogDescription>
            Define a functional module that can be attached to schemes and hold custom input forms.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {error ? (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </p>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mod-name">Module name *</Label>
              <Input
                id="mod-name"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugEdited) setSlug(slugifyKey(val, "module"));
                }}
                placeholder="e.g. Bamboo Value Chain"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mod-slug">Module slug / ID</Label>
              <Input
                id="mod-slug"
                value={slug}
                disabled={Boolean(editingModule)}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugifyKey(e.target.value, "module"));
                }}
                placeholder="bamboo-value-chain"
                className="font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mod-focus">Focus tag</Label>
              <Input
                id="mod-focus"
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                placeholder="e.g. Clusters & livelihood"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mod-tagline">Short tagline</Label>
              <Input
                id="mod-tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. SHG processing units & dispatch"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mod-blurb">Description</Label>
            <Textarea
              id="mod-blurb"
              rows={2}
              value={blurb}
              onChange={(e) => setBlurb(e.target.value)}
              placeholder="What field activities and reports belong in this module?"
            />
          </div>

          <div className="space-y-2">
            <Label>Accent color</Label>
            <div className="flex flex-wrap gap-2">
              {MODULE_ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setAccentKey(opt.key)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
                    accentKey === opt.key
                      ? cn(opt.bg, opt.border, opt.icon, "ring-2 ring-primary/30")
                      : "border-border/70 bg-card text-muted-foreground hover:bg-surface",
                  )}
                >
                  <span className={cn("size-2.5 rounded-full", opt.swatch)} />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Icon</Label>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
              {MODULE_ICON_OPTIONS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  title={label}
                  onClick={() => setIconKey(key)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg border p-2 text-[10px] transition-all",
                    iconKey === key
                      ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30"
                      : "border-border/70 bg-card text-muted-foreground hover:bg-surface",
                  )}
                >
                  <Icon className="size-4" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cover image</Label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {COVER_IMAGE_OPTIONS.map((img) => (
                <button
                  key={img.value}
                  type="button"
                  onClick={() => setImage(img.value)}
                  className={cn(
                    "relative h-14 overflow-hidden rounded-lg border-2 transition-all",
                    image === img.value
                      ? "border-primary ring-2 ring-primary/25"
                      : "border-transparent opacity-75 hover:opacity-100",
                  )}
                  title={img.label}
                >
                  <Image
                    src={img.value}
                    alt={img.label}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Submission checklist</Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setChecklist((prev) => [...prev, ""])}
              >
                <Plus className="mr-1 size-3" />
                Add check
              </Button>
            </div>
            <div className="space-y-2">
              {checklist.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={item}
                    onChange={(e) =>
                      setChecklist((prev) =>
                        prev.map((c, i) => (i === idx ? e.target.value : c)),
                      )
                    }
                    placeholder="Verification check for officers…"
                    className="h-8 text-xs"
                  />
                  {checklist.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() =>
                        setChecklist((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 className="size-3.5 text-rose-600" />
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="button" className="rounded-full" onClick={handleSave}>
            {editingModule ? "Save module" : "Create module"}
          </Button>
        </DialogFooter>
      </DialogContent>
  );
}
