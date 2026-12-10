"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { cn } from "@/lib/utils";

const emojiChoices = ["🍻", "👋", "💡", "🎙️", "🙌", "✨"];
const extensions = [StarterKit.configure({
  heading: { levels: [1, 2, 3, 4] },
  link: { openOnClick: false, autolink: false },
})];

export function RichEditor({ initialContent, disabled, onChange }: {
  initialContent: string; disabled: boolean; onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions,
    immediatelyRender: false,
    content: initialContent,
    editorProps: { attributes: {
      "aria-label": "Contenido del artículo",
      role: "textbox",
      "aria-multiline": "true",
      class: "prose prose-invert min-h-44 max-w-none px-3 py-2 focus:outline-none",
    } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => editor ? {
      bold: editor.isActive("bold"), italic: editor.isActive("italic"),
      h2: editor.isActive("heading", { level: 2 }), h3: editor.isActive("heading", { level: 3 }),
      bullet: editor.isActive("bulletList"), numbered: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"), link: editor.isActive("link"),
    } : null,
  });

  if (!editor) return <p className="text-muted-foreground">Cargando editor…</p>;

  function insertLink() {
    if (!editor) return;
    const value = window.prompt("Enlace (https://)", editor.getAttributes("link").href ?? "");
    if (value === null) return;
    if (!value.trim()) return void editor.chain().focus().extendMarkRange("link").unsetLink().run();
    const url = URL.parse(value.trim());
    if (!url || !["http:", "https:", "mailto:"].includes(url.protocol)) return;
    if (editor.state.selection.empty && !editor.isActive("link")) {
      editor.chain().focus().insertContent({ type: "text", text: value.trim(), marks: [{ type: "link", attrs: { href: url.href } }] }).run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url.href }).run();
    }
  }

  const tools = [
    ["Negrita", active?.bold, () => editor.chain().focus().toggleBold().run()],
    ["Cursiva", active?.italic, () => editor.chain().focus().toggleItalic().run()],
    ["H2", active?.h2, () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
    ["H3", active?.h3, () => editor.chain().focus().toggleHeading({ level: 3 }).run()],
    ["Viñetas", active?.bullet, () => editor.chain().focus().toggleBulletList().run()],
    ["Numerada", active?.numbered, () => editor.chain().focus().toggleOrderedList().run()],
    ["Cita", active?.quote, () => editor.chain().focus().toggleBlockquote().run()],
    ["Insertar enlace", active?.link, insertLink],
  ] as const;

  return (
    <div>
      <p className="mb-1.5 font-medium">Contenido del artículo</p>
      <div className={cn("rounded-lg border border-input bg-background focus-within:ring-1 focus-within:ring-primary", disabled && "pointer-events-none opacity-60")} inert={disabled}>
        <div className="flex flex-wrap gap-1 border-b border-hairline p-2" role="group" aria-label="Formato del texto">
          {tools.map(([label, pressed, run]) => (
            <button type="button" key={label} aria-pressed={pressed ?? false} onMouseDown={(event) => event.preventDefault()} onClick={run}
              className={cn("rounded px-2 py-1 hover:bg-white/10", pressed && "bg-primary/15 text-primary")}>{label}</button>
          ))}
          <select aria-label="Insertar emoji" value="" className="rounded bg-surface px-2 py-1" onChange={(event) => {
            if (event.target.value) editor.chain().focus().insertContent(event.target.value).run();
          }}>
            <option value="">Emojis</option>
            {emojiChoices.map((emoji) => <option key={emoji} value={emoji}>{emoji}</option>)}
          </select>
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
