/**
 * RichTextEditor
 *
 * Lightweight WYSIWYG HTML editor using `contentEditable` for editing formatted
 * article text (bold, italic, headings, lists, links) and inserting images from the Media Library.
 */
import React, { useEffect, useRef } from "react";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  onRequestImage?: () => void;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  onRequestImage,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  // Sync external HTML value changes (e.g., when loading an article or inserting an image)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  /** Executes a formatting command on the current text selection and emits updated HTML. */
  const exec = (command: string, arg?: string) => {
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  /** Prompts for a URL and wraps the selected text in an anchor tag. */
  const handleLink = () => {
    const url = window.prompt("Ingresá la URL del enlace:");
    if (url) exec("createLink", url);
  };

  return (
    <div className="border border-blush/60 rounded-lg overflow-hidden bg-white">
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-blush/40 bg-pastel-pink/30">
        <button
          type="button"
          onClick={() => exec("bold")}
          className="p-1.5 rounded hover:bg-white text-gray-700"
          title="Negrita"
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          className="p-1.5 rounded hover:bg-white text-gray-700"
          title="Cursiva"
        >
          <Italic size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<h2>")}
          className="p-1.5 rounded hover:bg-white text-gray-700"
          title="Título H2"
        >
          <Heading2 size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<h3>")}
          className="p-1.5 rounded hover:bg-white text-gray-700"
          title="Subtítulo H3"
        >
          <Heading3 size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          className="p-1.5 rounded hover:bg-white text-gray-700"
          title="Lista con viñetas"
        >
          <List size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          className="p-1.5 rounded hover:bg-white text-gray-700"
          title="Lista numerada"
        >
          <ListOrdered size={16} />
        </button>
        <button
          type="button"
          onClick={handleLink}
          className="p-1.5 rounded hover:bg-white text-gray-700"
          title="Insertar enlace"
        >
          <LinkIcon size={16} />
        </button>
        {onRequestImage && (
          <button
            type="button"
            onClick={onRequestImage}
            className="p-1.5 rounded hover:bg-white text-gray-700 flex items-center gap-1 text-xs font-medium"
            title="Insertar imagen de biblioteca"
          >
            <ImageIcon size={16} />
            <span className="hidden sm:inline">Imagen</span>
          </button>
        )}
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={() => {
          if (editorRef.current) onChange(editorRef.current.innerHTML);
        }}
        className="min-h-[260px] p-4 text-sm text-gray-800 focus:outline-none prose max-w-none"
      />
    </div>
  );
};
