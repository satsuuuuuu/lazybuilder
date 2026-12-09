import { useState } from "react";
import {
  Copy,
  FolderKanban,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { SECTION_REGISTRY } from "../sections";
import { StyledSectionWrapper } from "./StyledSectionWrapper";

function TopSectionMiniPreview({ sections = [] }) {
  const topSection = Array.isArray(sections) && sections.length > 0 ? sections[0] : null;
  const Comp = topSection ? SECTION_REGISTRY[topSection.type]?.component : null;

  if (!topSection || !Comp) {
    return (
      <div className="mt-3 flex h-36 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#F4F5F7] px-3 text-center">
        <span className="text-[11px] font-bold text-slate-400">
          Empty canvas — open builder to add a top section
        </span>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
        <span>Top Section Preview</span>
        <span className="truncate text-[#2563EB]">
          {SECTION_REGISTRY[topSection.type]?.label || topSection.type}
        </span>
      </div>
      <div className="@container relative h-36 w-full overflow-hidden rounded-xl border-2 border-[#111827] bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none origin-top-left select-none"
          style={{
            width: "1200px",
            transform: "scale(0.26)",
          }}
        >
          <StyledSectionWrapper props={topSection.props}>
            <Comp {...topSection.props} replayKey={0} />
          </StyledSectionWrapper>
        </div>
      </div>
    </div>
  );
}

export function ProjectsMenuPage({
  projects = [],
  trashedProjects = [],
  onOpenProject,
  onCreateProject,
  onDuplicateProject,
  onRenameProject,
  onMoveToTrash,
  onRestoreProject,
  onDeleteForever,
  onEmptyTrash,
}) {
  const [tab, setTab] = useState("active");
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [newPreset, setNewPreset] = useState("namaido");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const q = search.trim().toLowerCase();

  const filteredActive = projects.filter(
    (p) => !q || (p.name || "").toLowerCase().includes(q)
  );

  const filteredTrash = trashedProjects.filter(
    (p) => !q || (p.name || "").toLowerCase().includes(q)
  );

  const handleCreate = (e) => {
    e.preventDefault();
    const title = newName.trim() || "Untitled Website";
    onCreateProject(title, newPreset);
    setNewName("");
  };

  const startRename = (proj) => {
    setEditingId(proj.id);
    setEditingTitle(proj.name || "");
  };

  const commitRename = (id) => {
    if (editingTitle.trim()) {
      onRenameProject(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  const formatDate = (ts) => {
    if (!ts) return "Saved locally";
    try {
      return new Date(ts).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Saved locally";
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111827]">
      <header className="flex h-16 items-center justify-between border-b-2 border-[#111827] bg-white px-6">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="LAzy builder logo"
            className="h-10 w-10 rounded-lg border-2 border-[#111827] bg-white object-contain p-0.5 shadow-[2px_2px_0px_#111827]"
          />
          <div className="leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight text-[#111827]">
              LAzy <span className="font-medium text-slate-400">builder</span>
            </span>
            <span className="mt-0.5 block text-[9px] font-bold tracking-[0.18em] text-slate-500 uppercase">
              Local PC Projects Menu
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1 text-xs font-bold text-slate-700 sm:inline-block">
            {projects.length} Saved
          </span>
          <span className="hidden rounded-full border-2 border-[#111827] bg-[#F59E0B]/30 px-3 py-1 text-xs font-bold text-[#111827] sm:inline-block">
            {trashedProjects.length} in Trash
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border-2 border-[#111827] bg-white p-5 shadow-[4px_4px_0px_#111827]"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="size-4 text-[#2563EB]" />
              <h1 className="font-display text-base font-extrabold text-[#111827]">
                New Website Project
              </h1>
            </div>
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-[#2563EB]" />
              <span className="size-2.5 rounded-full bg-[#F59E0B]" />
              <span className="size-2.5 rounded-full bg-[#EF4444]" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <input
              type="text"
              placeholder="Project name (e.g. NAMAIDO Landing, Salon Promo)..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-xl border-2 border-[#111827] bg-[#F4F5F7] px-3.5 py-2 text-xs font-semibold text-[#111827] focus:bg-white focus:outline-none sm:col-span-6"
            />
            <select
              value={newPreset}
              onChange={(e) => setNewPreset(e.target.value)}
              className="rounded-xl border-2 border-[#111827] bg-white px-3 py-2 text-xs font-bold text-[#111827] sm:col-span-3"
            >
              <option value="namaido">Preset: NAMAIDO</option>
              <option value="industrial">Preset: All 6 Wireframes</option>
              <option value="blank">Preset: Blank Canvas</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#111827] bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-700 sm:col-span-3"
            >
              <Plus className="size-4" />
              Add Project
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-xl border-2 border-[#111827] bg-white p-1 shadow-[2px_2px_0px_#111827]">
            <button
              type="button"
              onClick={() => setTab("active")}
              className={`rounded-lg px-4 py-1.5 text-xs font-extrabold transition ${
                tab === "active"
                  ? "bg-[#2563EB] text-white"
                  : "text-[#111827] hover:bg-[#F4F5F7]"
              }`}
            >
              Saved Projects ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("trash")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-extrabold transition ${
                tab === "trash"
                  ? "bg-[#EF4444] text-white"
                  : "text-[#111827] hover:bg-[#F4F5F7]"
              }`}
            >
              <Trash2 className="size-3.5" />
              Trash ({trashedProjects.length})
            </button>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2 sm:max-w-md">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border-2 border-[#111827] bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-[#111827] focus:outline-none"
              />
            </div>

            {tab === "trash" && trashedProjects.length > 0 && (
              <button
                type="button"
                onClick={onEmptyTrash}
                className="rounded-xl border-2 border-[#111827] bg-[#EF4444] px-3 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] hover:bg-red-600"
              >
                Empty Trash
              </button>
            )}
          </div>
        </div>

        {tab === "active" ? (
          filteredActive.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#111827] bg-white p-12 text-center">
              <p className="font-display text-sm font-extrabold text-[#111827]">
                No saved projects found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Create a new project above or check your Trash tab to restore deleted projects.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredActive.map((proj) => {
                const secCount = Array.isArray(proj.sections) ? proj.sections.length : 0;
                const isEditing = editingId === proj.id;

                return (
                  <article
                    key={proj.id}
                    className="flex flex-col justify-between rounded-2xl border-2 border-[#111827] bg-white p-5 shadow-[4px_4px_0px_#111827]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="size-2.5 rounded-full bg-[#2563EB]" />
                          <span className="size-2.5 rounded-full bg-[#F59E0B]" />
                          <span className="size-2.5 rounded-full bg-[#EF4444]" />
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#111827] bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          <Layers className="size-3 text-[#2563EB]" />
                          {secCount} {secCount === 1 ? "section" : "sections"}
                        </span>
                      </div>

                      <TopSectionMiniPreview sections={proj.sections} />

                      {isEditing ? (
                        <div className="mt-4 flex items-center gap-1.5">
                          <input
                            type="text"
                            autoFocus
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitRename(proj.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="flex-1 rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-2.5 py-1 text-xs font-bold text-[#111827]"
                          />
                          <button
                            type="button"
                            onClick={() => commitRename(proj.id)}
                            className="rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2.5 py-1 text-xs font-bold text-white"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <h2 className="mt-4 truncate font-display text-base font-extrabold text-[#111827]">
                          {proj.name || "Untitled Website"}
                        </h2>
                      )}

                      <p className="mt-1 text-[11px] font-medium text-slate-500">
                        Updated {formatDate(proj.updatedAt)}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-200 pt-3.5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(proj.id)}
                        className="flex-1 rounded-xl border-2 border-[#111827] bg-[#2563EB] px-3 py-1.5 text-center text-xs font-bold text-white shadow-[2px_2px_0px_#111827] transition hover:bg-blue-700"
                      >
                        Open Builder
                      </button>

                      <button
                        type="button"
                        title="Rename Project"
                        aria-label="Rename Project"
                        onClick={() => startRename(proj)}
                        className="rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-1.5 text-[#111827] hover:bg-white"
                      >
                        <Pencil className="size-3.5" />
                      </button>

                      <button
                        type="button"
                        title="Duplicate Project"
                        aria-label="Duplicate Project"
                        onClick={() => onDuplicateProject(proj.id)}
                        className="rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-1.5 text-[#111827] hover:bg-white"
                      >
                        <Copy className="size-3.5" />
                      </button>

                      <button
                        type="button"
                        title="Move to Trash"
                        aria-label="Move to Trash"
                        onClick={() => onMoveToTrash(proj.id)}
                        className="rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-1.5 text-[#EF4444] hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : (
          filteredTrash.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#111827] bg-white p-12 text-center">
              <p className="font-display text-sm font-extrabold text-[#111827]">
                Trash is empty
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Projects moved to trash appear here so you can restore or permanently delete them.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTrash.map((proj) => {
                const secCount = Array.isArray(proj.sections) ? proj.sections.length : 0;
                return (
                  <article
                    key={proj.id}
                    className="flex flex-col justify-between rounded-2xl border-2 border-[#111827] bg-white/90 p-5 shadow-[4px_4px_0px_#111827]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-md border border-[#111827] bg-[#EF4444]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#EF4444] uppercase">
                          In Trash
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {secCount} {secCount === 1 ? "section" : "sections"}
                        </span>
                      </div>

                      <TopSectionMiniPreview sections={proj.sections} />

                      <h2 className="mt-3 truncate font-display text-base font-extrabold text-[#111827]">
                        {proj.name || "Untitled Website"}
                      </h2>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Trashed {formatDate(proj.trashedAt || proj.updatedAt)}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-200 pt-3.5">
                      <button
                        type="button"
                        onClick={() => onRestoreProject(proj.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#111827] bg-[#F59E0B] px-3 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] hover:opacity-90"
                      >
                        <RotateCcw className="size-3.5" />
                        Restore
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteForever(proj.id)}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border-2 border-[#111827] bg-[#EF4444] px-3 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] hover:bg-red-600"
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}
      </main>
    </div>
  );
}
