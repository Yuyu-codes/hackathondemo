import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect, type CSSProperties } from 'react'

const toolbarBtn: CSSProperties = {
  padding: '4px 8px',
  fontSize: 12,
  border: '1px solid var(--color-border)',
  borderRadius: 4,
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
  lineHeight: 1.2,
}

const toolbarBtnActive: CSSProperties = {
  ...toolbarBtn,
  background: 'var(--color-primary-soft)',
  color: 'var(--color-primary)',
  borderColor: 'var(--color-primary)',
  fontWeight: 600,
}

export function plainTextToHtml(text: string): string {
  if (!text.trim()) return '<p></p>'
  if (/<[a-z][\s\S]*>/i.test(text)) return text
  return text
    .split(/\n\n+/)
    .map((block) => `<p>${block.replace(/\n/g, '<br>')}</p>`)
    .join('')
}

export function isHtmlContent(text: string): boolean {
  return /<[a-z][\s\S]*>/i.test(text)
}

type RichTextEditorProps = {
  /** Remount/reset content when this changes (e.g. postId + editSession) */
  contentKey: string
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
}

export function RichTextEditor({
  contentKey,
  value,
  onChange,
  placeholder = '在此编辑正文…',
  minHeight = 200,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: plainTextToHtml(value),
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'rich-text-editor-body',
        style: `min-height:${minHeight}px`,
      },
    },
  })

  useEffect(() => {
    if (!editor) return
    editor.commands.setContent(plainTextToHtml(value), { emitUpdate: false })
    // intentionally only when contentKey changes (switch post / re-enter edit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentKey, editor])

  if (!editor) return null

  return (
    <div className="rich-text-editor">
      <div className="rich-text-toolbar" role="toolbar" aria-label="富文本工具栏">
        <button
          type="button"
          style={editor.isActive('bold') ? toolbarBtnActive : toolbarBtn}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          粗体
        </button>
        <button
          type="button"
          style={editor.isActive('italic') ? toolbarBtnActive : toolbarBtn}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          斜体
        </button>
        <button
          type="button"
          style={editor.isActive('heading', { level: 2 }) ? toolbarBtnActive : toolbarBtn}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          标题
        </button>
        <button
          type="button"
          style={editor.isActive('bulletList') ? toolbarBtnActive : toolbarBtn}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          列表
        </button>
        <button
          type="button"
          style={editor.isActive('orderedList') ? toolbarBtnActive : toolbarBtn}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          编号
        </button>
        <button
          type="button"
          style={editor.isActive('blockquote') ? toolbarBtnActive : toolbarBtn}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          引用
        </button>
        <button
          type="button"
          style={toolbarBtn}
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        >
          清除格式
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
