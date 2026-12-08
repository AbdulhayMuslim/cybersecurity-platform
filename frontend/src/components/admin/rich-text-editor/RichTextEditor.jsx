"use client";

import AppButton from "@/components/shared/AppButton";

import { Component, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { EditorContent, Extension, Node, NodeViewWrapper, ReactNodeViewRenderer, mergeAttributes, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import TextAlign from '@tiptap/extension-text-align'
import { AlignCenter, AlignLeft, AlignRight, Bold, Check, ChevronDown, Columns3, FileText, FileVideo, Heading2, Heading3, Highlighter, ImagePlus, Italic, LayoutGrid, Link2, List, ListOrdered, Minus, MousePointerClick, Paperclip, Pencil, Plus, Redo2, Replace, Shapes, Trash2, Underline as UnderlineIcon, Undo2, X } from 'lucide-react'
import AudioMedia from './media/AudioMedia.jsx'
import ImageMedia from './media/ImageMedia.jsx'
import VideoMedia from './media/VideoMedia.jsx'
import { editorTranslations as translations } from './translations.js'
import { sanitizeRichText } from './sanitizeRichText.js'
import { revokeLocalUpload } from './localUpload.js'
import { normalizeYouTubeId } from './youtube.js'
import useModalFocus from '@/components/shared/useModalFocus'
import usePopupTransition from '@/components/shared/usePopupTransition'
import { dropdownExitDuration, dropdownMotion, popupBackdropMotion, popupPanelMotion } from '@/components/shared/dashboardMotion'
import MediaPickerModal from '@/components/admin/MediaPickerModal.jsx'
import { richTextActionButtonStyles } from '@/components/shared/richTextActionButtonStyles.jsx'
import englishMedia from './locales/en-media.json'
import dariMedia from './locales/prs-media.json'
import pashtoMedia from './locales/ps-media.json'


// Tailwind utilities for TipTap-generated markup and editor controls.
const editorScrollbar = '[scrollbar-color:var(--admin-brand)_var(--editor-input)] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-(--editor-input) [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-admin-brand';
const editorDivider = '[&>hr]:my-3 [&>hr]:h-0 [&>hr]:border-0 [&>hr]:border-t [&>hr]:border-[#bcc7d5] dark:[&>hr]:border-admin-border';
const cellCaretStyles = '[&_.cms-opportunity-prose_*]:[caret-color:var(--admin-brand)]! [&_.cms-opportunity-prose_*::selection]:[background:var(--selection-bg)]!';
const editorStyles = [
  `[--admin-brand:var(--brand-primary,_#f38022)]`,
  `[--admin-brand-soft:color-mix(in_srgb,_var(--admin-brand)_12%,_var(--admin-card))]`,
  `[--admin-heading:#172033]`,
  `[--admin-muted:#68738a]`,
  `[--admin-border:#e4e8f0]`,
  `[--admin-card:#fff]`,
  `[--admin-control-soft:#f3f5f9]`,
  `[--editor-field:#f7f9fc]`,
  `[--editor-input:#f3f6fa]`,
  `[--editor-field-border:#cfd8e5]`,
  `[--font-heading:inherit]`,
  `[color:var(--admin-muted)]`,
  `[font-family:inherit]`,
  `dark:[--admin-brand:var(--brand-primary,_#f38022)]`,
  `dark:[--admin-brand-soft:color-mix(in_srgb,_var(--admin-brand)_18%,_transparent)]`,
  `dark:[--admin-heading:#f7f9fd]`,
  `dark:[--admin-muted:#b4bfd1]`,
  `dark:[--admin-border:#39465b]`,
  `dark:[--admin-card:#1d2a3a]`,
  `dark:[--admin-control-soft:#223044]`,
  `dark:[--editor-field:#212d3e]`,
  `dark:[--editor-input:#111a27]`,
  `dark:[--editor-field-border:#45546c]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)]:[margin-block:1rem_.5rem]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)]:[color:var(--admin-heading)]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)]:[font-family:var(--font-heading)]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)]:[font-weight:800]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)]:[line-height:1.5]`,
  `[&_.cms-opportunity-prose_>_h2]:[font-size:1.35rem]`,
  `[&_.cms-opportunity-prose_>_h3]:[font-size:1.1rem]`,
  `[&_.cms-opportunity-prose_em]:[font-style:italic]!`,
  `[&_.cms-opportunity-prose_em]:[font-synthesis:style]`,
  `[&_.cms-opportunity-prose_a]:[color:var(--admin-brand)]`,
  `[&_.cms-opportunity-prose_a]:[font-weight:600]`,
  `[&_.cms-opportunity-prose_a]:[text-decoration:underline]`,
  `[&_.cms-opportunity-prose_a]:[text-decoration-thickness:1.5px]`,
  `[&_.cms-opportunity-prose_a]:[text-underline-offset:3px]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[content:attr(data-icon)]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[display:inline-grid]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[width:2.5rem]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[height:2.5rem]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[margin-inline-end:.65rem]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[place-items:center]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[border:1px_solid_color-mix(in_srgb,_var(--admin-brand)_36%,_var(--admin-border))]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[border-radius:.75rem]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[background:color-mix(in_srgb,_var(--admin-brand)_19%,_var(--admin-card))]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[box-shadow:0_5px_14px_color-mix(in_srgb,_var(--admin-brand)_14%,_transparent)]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[color:var(--admin-brand)]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[font-family:sans-serif]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[font-size:1.15rem]`,
  `[&_.cms-opportunity-prose_>_:where(h2,_h3)[data-icon]::before]:[vertical-align:middle]`,
  `[&_.cms-heading-content]:[display:inline]`,
  `[&_.cms-heading-icon]:[position:relative]`,
  `[&_.cms-heading-icon]:[display:inline-grid]`,
  `[&_.cms-heading-icon]:[width:2.5rem]`,
  `[&_.cms-heading-icon]:[height:2.5rem]`,
  `[&_.cms-heading-icon]:[place-items:center]`,
  `[&_.cms-heading-icon]:[border:1px_solid_color-mix(in_srgb,_var(--admin-brand)_36%,_var(--admin-border))]`,
  `[&_.cms-heading-icon]:[border-radius:.75rem]`,
  `[&_.cms-heading-icon]:[background:color-mix(in_srgb,_var(--admin-brand)_19%,_var(--admin-card))]`,
  `[&_.cms-heading-icon]:[box-shadow:0_5px_14px_color-mix(in_srgb,_var(--admin-brand)_14%,_transparent)]`,
  `[&_.cms-heading-icon]:[color:var(--admin-brand)]`,
  `[&_.cms-heading-icon]:[font-family:sans-serif]`,
  `[&_.cms-heading-icon]:[font-size:1.15rem]`,
  `[&_.cms-heading-icon]:[vertical-align:middle]`,
  `[&_.cms-heading-icon[hidden]]:[display:none]`,
  `[&_.cms-heading-icon-spacer[hidden]]:[display:none]`,
  `[&_.cms-heading-icon-spacer]:[display:inline-block]`,
  `[&_.cms-heading-icon-spacer]:[width:.65rem]`,
  `[&_.cms-heading-icon-spacer]:[height:1px]`,
  `[&_.cms-heading-icon-spacer]:[pointer-events:none]`,
  `[&_.cms-heading-icon-spacer]:[vertical-align:middle]`,
  `[&_.cms-heading-icon-remove]:[position:absolute]`,
  `[&_.cms-heading-icon-remove]:[inset-block-start:-.4rem]`,
  `[&_.cms-heading-icon-remove]:[inset-inline-end:-.4rem]`,
  `[&_.cms-heading-icon-remove]:[display:grid]`,
  `[&_.cms-heading-icon-remove]:[width:1.15rem]`,
  `[&_.cms-heading-icon-remove]:[height:1.15rem]`,
  `[&_.cms-heading-icon-remove]:[place-items:center]`,
  `[&_.cms-heading-icon-remove]:[border:1px_solid_white]`,
  `[&_.cms-heading-icon-remove]:[border-radius:999px]`,
  `[&_.cms-heading-icon-remove]:[background:#dc2626]`,
  `[&_.cms-heading-icon-remove]:[box-shadow:0_3px_8px_rgb(15_23_42_/_.25)]`,
  `[&_.cms-heading-icon-remove]:[color:white]`,
  `[&_.cms-heading-icon-remove]:[font-size:.85rem]`,
  `[&_.cms-heading-icon-remove]:[font-weight:700]`,
  `[&_.cms-heading-icon-remove]:[line-height:1]`,
  `[&_.cms-heading-icon-remove]:[opacity:0]`,
  `[&_.cms-heading-icon-remove]:[transition:opacity_.16s_ease,_background-color_.16s_ease]`,
  `[&_.cms-heading-icon-remove:hover]:[background:#b91c1c]`,
  `[&_.cms-opportunity-prose_[data-highlight-box]]:[margin-block:1rem]`,
  `[&_.cms-opportunity-prose_[data-highlight-box]]:[border-inline-start:4px_solid_var(--admin-brand)]`,
  `[&_.cms-opportunity-prose_[data-highlight-box]]:[border-radius:1rem]`,
  `[&_.cms-opportunity-prose_[data-highlight-box]]:[background:var(--admin-brand-soft)]`,
  `[&_.cms-opportunity-prose_[data-highlight-box]]:[padding:1rem_1.25rem]`,
  `[&_.cms-opportunity-prose_[data-highlight-box]]:[font-weight:600]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)]:[margin-block:.75rem]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)]:[padding-inline-start:1.5rem]`,
  `[&_.cms-opportunity-prose_ul]:[list-style:disc]`,
  `[&_.cms-opportunity-prose_ol]:[list-style:decimal]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns]]:[display:grid]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns]]:[column-gap:1.25rem]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns]]:[row-gap:.35rem]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns="2"]]:[grid-template-columns:repeat(2,_minmax(0,_1fr))]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns="3"]]:[grid-template-columns:repeat(3,_minmax(0,_1fr))]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns]_>_li]:[min-width:0]`,
  `[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns]_>_li]:[margin-block:0]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]]:[margin-block:1rem]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]]:[overflow:hidden]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]]:[border:1px_solid_var(--admin-border)]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]]:[border-radius:1rem]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]]:[background:var(--admin-control-soft)]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]]:[padding:.65rem]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]_audio]:[display:block]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]_audio]:[width:100%]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]_figcaption]:[padding:.55rem_.25rem_0]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]_figcaption]:[color:var(--admin-muted)]`,
  `[&_.cms-opportunity-prose_figure[data-editor-media]_figcaption]:[font-size:.75rem]`,
  `[@media(hover:hover)_and_(min-width:1024px)]:[&_.cms-heading-icon:hover_.cms-heading-icon-remove]:[opacity:1]`,
  `[@media(hover:none),_(max-width:1023px)]:[&_.cms-heading-icon.is-controls-visible_.cms-heading-icon-remove]:[opacity:1]`,
  `[@media(max-width:640px)]:[&_.cms-opportunity-prose_:where(ul,_ol)[data-columns]]:[grid-template-columns:minmax(0,_1fr)]`,
].join(" ");

const headingIconCategories = [
  { key: 'education', icon: '🎓', icons: ['🎓', '📚', '📖', '📘', '📗', '📕', '📙', '📝', '✏️', '🖊️', '📐', '📏', '🔬', '🔭', '🧪', '🧠', '🏫', '👨‍🎓', '👩‍🎓', '💡'] },
  { key: 'travel', icon: '🌍', icons: ['🌍', '🌎', '🌏', '✈️', '🛫', '🛬', '🧳', '🗺️', '🧭', '📍', '🏙️', '🏛️', '🏰', '⛰️', '🏖️', '🚆', '🚗', '🚌', '🚢', '🛂'] },
  { key: 'flags', icon: '🏳️', icons: ['🇦🇫', '🇩🇪', '🇬🇧', '🇺🇸', '🇨🇦', '🇦🇺', '🇫🇷', '🇮🇹', '🇪🇸', '🇳🇱', '🇧🇪', '🇨🇭', '🇦🇹', '🇸🇪', '🇳🇴', '🇩🇰', '🇫🇮', '🇵🇱', '🇨🇿', '🇭🇺', '🇹🇷', '🇦🇪', '🇸🇦', '🇶🇦', '🇮🇷', '🇵🇰', '🇮🇳', '🇨🇳', '🇯🇵', '🇰🇷', '🇲🇾', '🇸🇬', '🇳🇿', '🇷🇺', '🇺🇦', '🇧🇷'] },
  { key: 'work', icon: '💼', icons: ['💼', '🏢', '👔', '🤝', '📊', '📈', '📉', '🧑‍💻', '⚙️', '🛠️', '💰', '💳', '🏦', '🧾', '📋', '🎯', '🚀', '🏆', '🥇', '✅'] },
  { key: 'documents', icon: '📄', icons: ['📄', '📃', '📑', '🗂️', '📁', '📂', '🗃️', '🗄️', '📎', '🔗', '🔖', '🏷️', '✉️', '📨', '📬', '🖨️', '🔏', '🔐', '🪪', '📜'] },
  { key: 'communication', icon: '💬', icons: ['💬', '🗨️', '💭', '📣', '📢', '🔔', '📞', '☎️', '📱', '📧', '📮', '🎙️', '🎧', '📻', '📺', '📷', '🎥', '🌐', '👥', '🙋'] },
  { key: 'alerts', icon: '⚠️', icons: ['⚠️', '❗', '❓', '‼️', '⁉️', '🚨', '⛔', '🛑', '🔴', '🟠', '🟡', '🟢', '🔵', 'ℹ️', '✅', '❌', '☑️', '🔒', '⏰', '📅'] },
  { key: 'general', icon: '⭐', icons: ['⭐', '🌟', '✨', '💫', '🔥', '❤️', '💜', '💙', '🧡', '👍', '👏', '🙌', '💪', '🎉', '🎊', '🎁', '🔑', '📌', '🧩', '♻️'] },
]

const HighlightBox = Node.create({ name: 'highlightBox', group: 'block', content: 'block+', defining: true, parseHTML: () => [{ tag: 'div[data-highlight-box]' }], renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-highlight-box': '' }), 0] })

function createIconHeadingNodeView({ node, editor, getPos }) {
  const dom = document.createElement(`h${node.attrs.level}`)
  const contentDOM = document.createElement('span')
  const icon = document.createElement('span')
  const spacer = document.createElement('span')
  const iconValue = document.createElement('span')
  const remove = document.createElement('button')
  dom.className = 'cms-heading-node'
  contentDOM.className = 'cms-heading-content'
  icon.className = 'cms-heading-icon'
  icon.contentEditable = 'false'
  spacer.className = 'cms-heading-icon-spacer'
  spacer.contentEditable = 'false'
  iconValue.className = 'cms-heading-icon-value'
  remove.type = 'button'
  remove.className = 'cms-heading-icon-remove'
  remove.setAttribute('aria-label', 'Remove icon')
  const removeIcon = document.createElement('span')
  removeIcon.setAttribute('aria-hidden', 'true')
  removeIcon.textContent = '×'
  remove.append(removeIcon)
  icon.append(iconValue, remove)
  dom.append(icon, spacer, contentDOM)

  const renderIcon = (value) => {
    iconValue.textContent = value || ''
    icon.hidden = !value
    spacer.hidden = !value
  }
  const renderAlignment = (textAlign) => { dom.style.textAlign = textAlign || '' }
  renderIcon(node.attrs.icon)
  renderAlignment(node.attrs.textAlign)

  icon.addEventListener('click', () => icon.classList.add('is-controls-visible'))
  remove.addEventListener('pointerdown', (event) => event.preventDefault())
  remove.addEventListener('click', (event) => {
    event.preventDefault()
    event.stopPropagation()
    const position = getPos()
    const currentNode = editor.state.doc.nodeAt(position)
    if (!currentNode) return
    editor.view.dispatch(editor.state.tr.setNodeMarkup(position, undefined, { ...currentNode.attrs, icon: null }))
    editor.commands.focus()
  })

  return {
    dom,
    contentDOM,
    update(updatedNode) {
      if (updatedNode.type !== node.type || updatedNode.attrs.level !== node.attrs.level) return false
      node = updatedNode
      renderIcon(updatedNode.attrs.icon)
      renderAlignment(updatedNode.attrs.textAlign)
      if (!updatedNode.attrs.icon) icon.classList.remove('is-controls-visible')
      return true
    },
  }
}

const IconHeading = Node.create({
  name: 'heading', group: 'block', content: 'inline*', defining: true,
  addAttributes: () => ({ level: { default: 2, renderHTML: () => ({}) }, icon: { default: null, parseHTML: (element) => element.getAttribute('data-icon'), renderHTML: ({ icon }) => icon ? { 'data-icon': icon } : {} } }),
  parseHTML: () => [{ tag: 'h2', attrs: { level: 2 } }, { tag: 'h3', attrs: { level: 3 } }],
  renderHTML: ({ node, HTMLAttributes }) => [`h${node.attrs.level}`, mergeAttributes(HTMLAttributes), 0],
  addCommands() { return { toggleHeading: (attributes) => ({ commands }) => commands.toggleNode(this.name, 'paragraph', attributes) } },
  addNodeView: () => createIconHeadingNodeView,
})

const MediaBlock = Node.create({
  name: 'mediaBlock', group: 'block', atom: true, draggable: true,
  addOptions: () => ({ language: 'prs', onEdit: () => {} }),
  addAttributes: () => ({ src: { default: '' }, youtubeId: { default: '' }, mediaType: { default: 'image' }, name: { default: '' }, title: { default: '' }, caption: { default: '' }, alt: { default: '' }, author: { default: '' }, avatar: { default: '' }, poster: { default: '' }, mimeType: { default: '' } }),
  parseHTML: () => [{ tag: 'figure[data-editor-media]', getAttrs: (element) => ({ src: element.getAttribute('data-src'), youtubeId: element.getAttribute('data-youtube-id'), mediaType: element.getAttribute('data-media-type'), name: element.getAttribute('data-name'), title: element.getAttribute('data-title'), caption: element.getAttribute('data-caption'), alt: element.getAttribute('data-alt'), author: element.getAttribute('data-author'), avatar: element.getAttribute('data-avatar'), poster: element.getAttribute('data-poster'), mimeType: element.getAttribute('data-mime-type') }) }],
  renderHTML: ({ node }) => { const attrs = node.attrs; const media = attrs.mediaType === 'image' ? ['img', { src: attrs.src, alt: attrs.alt || attrs.title }] : attrs.youtubeId ? ['div'] : [attrs.mediaType, { src: attrs.src, controls: 'true', preload: 'metadata', poster: attrs.poster || null }]; return ['figure', { 'data-editor-media': '', 'data-src': attrs.src, 'data-youtube-id': attrs.youtubeId, 'data-media-type': attrs.mediaType, 'data-name': attrs.name, 'data-title': attrs.title, 'data-caption': attrs.caption, 'data-alt': attrs.alt, 'data-author': attrs.author, 'data-avatar': attrs.avatar, 'data-poster': attrs.poster, 'data-mime-type': attrs.mimeType }, media, ['figcaption', {}, attrs.caption || attrs.title || attrs.name]] },
  addNodeView: () => ReactNodeViewRenderer(EditorMediaNodeView),
})

const MediaGrid = Node.create({
  name: 'mediaGrid', group: 'block', atom: true, draggable: true,
  addOptions: () => ({ language: 'prs', onEditSlot: () => {}, onCellEditorActivity: () => {} }),
  addAttributes: () => ({ layout: { default: 'two' }, items: { default: [] } }),
  parseHTML: () => [{ tag: 'div[data-media-grid]', getAttrs: (element) => { try { return { layout: element.getAttribute('data-layout') || 'two', items: JSON.parse(element.getAttribute('data-items') || '[]') } } catch { return { layout: 'two', items: [] } } } }],
  renderHTML: ({ node }) => ['div', { 'data-media-grid': '', 'data-layout': node.attrs.layout, 'data-items': JSON.stringify(node.attrs.items) }],
  addNodeView: () => ReactNodeViewRenderer(EditorMediaGridNodeView, {
    stopEvent: ({ event }) => Boolean(event.target instanceof Element && event.target.closest('button, [data-grid-cell-editor]')),
  }),
})

const ActionButton = Node.create({
  name: 'actionButton', group: 'block', atom: true,
  addAttributes: () => ({ label: { default: '' }, href: { default: '' } }),
  parseHTML: () => [{ tag: 'div[data-editor-button]', getAttrs: (element) => ({ label: element.getAttribute('data-label'), href: element.getAttribute('data-href') }) }],
  renderHTML: ({ node }) => ['div', { 'data-editor-button': '', 'data-label': node.attrs.label, 'data-href': node.attrs.href }, ['a', { href: node.attrs.href, target: '_blank', rel: 'noopener noreferrer' }, node.attrs.label]],
})

const StructuredAttributes = Extension.create({
  name: 'structuredAttributes',
  addGlobalAttributes: () => [{ types: ['bulletList', 'orderedList'], attributes: { columns: { default: 1, parseHTML: (element) => Number(element.getAttribute('data-columns')) || 1, renderHTML: ({ columns }) => Number(columns) > 1 ? { 'data-columns': columns } : {} } } }],
})

const MultiColumnListNavigation = Extension.create({
  name: 'multiColumnListNavigation',
  priority: 1000,
  addKeyboardShortcuts() {
    const moveBetweenItems = (backward = false) => {
      const { state, view } = this.editor
      const { $from } = state.selection
      let listDepth = -1
      let itemDepth = -1

      for (let depth = $from.depth; depth > 0; depth -= 1) {
        const nodeName = $from.node(depth).type.name
        if (itemDepth < 0 && nodeName === 'listItem') itemDepth = depth
        if (nodeName === 'bulletList' || nodeName === 'orderedList') {
          listDepth = depth
          break
        }
      }

      if (listDepth < 0 || itemDepth !== listDepth + 1) return false
      const list = $from.node(listDepth)
      if (Number(list.attrs.columns) < 2) return false

      const itemIndex = $from.index(listDepth)
      const itemPosition = $from.before(itemDepth)
      const transaction = state.tr
      const selectionNear = state.selection.constructor.near

      if (backward) {
        if (itemIndex === 0) return false
        const previousPosition = itemPosition - list.child(itemIndex - 1).nodeSize
        transaction.setSelection(selectionNear(transaction.doc.resolve(previousPosition + 1), 1))
      } else if (itemIndex < list.childCount - 1) {
        const nextPosition = itemPosition + list.child(itemIndex).nodeSize
        transaction.setSelection(selectionNear(transaction.doc.resolve(nextPosition + 1), 1))
      } else {
        const newItem = state.schema.nodes.listItem.createAndFill()
        if (!newItem) return false
        const insertionPosition = $from.end(listDepth)
        transaction.insert(insertionPosition, newItem)
        transaction.setSelection(selectionNear(transaction.doc.resolve(insertionPosition + 1), 1))
      }

      view.dispatch(transaction.scrollIntoView())
      return true
    }

    return {
      Tab: () => moveBetweenItems(),
      'Shift-Tab': () => moveBetweenItems(true),
    }
  },
})

const getLanguage = () => { const lang = typeof document === 'undefined' ? 'en' : document.documentElement.lang; return lang === 'en' ? 'en' : lang === 'ps' ? 'ps' : 'prs' }
const editorExtensions = (copy, language, onEditMedia, onEditGridSlot, placeholder, onCellEditorActivity) => [StarterKit.configure({ link: false, underline: false, heading: false }), IconHeading, Underline, Link.configure({ openOnClick: false, autolink: true, defaultProtocol: 'https' }), Placeholder.configure({ placeholder: placeholder || copy.placeholder }), TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['left', 'center', 'right'] }), StructuredAttributes, MultiColumnListNavigation, HighlightBox, MediaBlock.configure({ language, onEdit: onEditMedia }), MediaGrid.configure({ language, onEditSlot: onEditGridSlot, onCellEditorActivity }), ActionButton]
const toolClass = 'grid h-9 min-w-0 w-full place-items-center rounded-lg border transition-colors disabled:opacity-35 md:size-9 md:min-w-9'

function EditorMediaNodeView({ node, selected, deleteNode, extension, getPos }) {
  const { src, youtubeId, mediaType, name, title, caption, alt, author, avatar, poster, mimeType } = node.attrs
  const displayTitle = title || name
  const media = mediaType === 'audio' ? { audio: { src, type: mimeType, title: displayTitle, speaker: author, avatar } } : mediaType === 'video' ? { video: { src, youtubeId, title: displayTitle, playLabel: displayTitle, poster } } : { imageAlt: alt || displayTitle, imageLabel: caption || displayTitle }
  return <NodeViewWrapper className={`group/media relative my-4 block w-full min-w-0 max-w-full rounded-[1.45rem] transition-shadow ${selected ? 'shadow-[0_0_0_3px_var(--admin-brand)]' : ''}`} contentEditable={false}><div className={`absolute top-3 end-3 z-20 flex gap-1.5 rounded-xl border border-white/20 bg-black/55 p-1.5 shadow-lg backdrop-blur-md transition-opacity group-hover/media:opacity-100 group-focus-within/media:opacity-100 ${selected ? 'opacity-100' : 'opacity-0'}`}>{mediaType !== 'audio' && <AppButton type="button" onClick={() => extension.options.onEdit(node.attrs, getPos())} className="grid size-8 place-items-center rounded-lg text-white transition hover:bg-white/20" aria-label="Edit media"><Pencil size={15} /></AppButton>}<AppButton type="button" onClick={deleteNode} className="grid size-8 place-items-center rounded-lg text-white transition hover:bg-red-600" aria-label="Delete media"><Trash2 size={15} /></AppButton></div>
    {mediaType === 'image' && <ImageMedia post={{ image: src }} media={media} />}
    {mediaType === 'video' && <VideoMedia post={{ image: '' }} media={media} />}
    {mediaType === 'audio' && <AudioMedia media={media} language={extension.options.language} />}
  </NodeViewWrapper>
}

function GridMediaItem({ item, language }) {
  const displayTitle = item.title || item.name
  if (item.mediaType === 'video') return <VideoMedia fill post={{ image: '' }} media={{ video: { src: item.src, youtubeId: item.youtubeId, title: displayTitle, playLabel: displayTitle, poster: item.poster } }} />
  if (item.mediaType === 'audio') return <AudioMedia compact language={language} media={{ audio: { src: item.src, type: item.mimeType, title: displayTitle, speaker: item.author, avatar: item.avatar } }} />
  return <ImageMedia fill post={{ image: item.src }} media={{ imageAlt: item.alt || displayTitle, imageLabel: item.caption || displayTitle }} />
}

function legacyGridText(text) {
  return `<p>${String(text || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll('\n', '<br>')}</p>`
}

function EditorMediaGridNodeView({ node, selected, deleteNode, extension, getPos, updateAttributes, editor }) {
  const { layout, items } = node.attrs
  const cellEditors = useRef(new Map())
  const pendingFocusCell = useRef(null)
  const copy = translations[getLanguage()]
  const layoutClass = layout === 'two' ? 'sm:grid-cols-2 sm:auto-rows-[minmax(15rem,auto)]' : layout === 'three' ? 'sm:grid-cols-3 sm:auto-rows-[minmax(13rem,auto)]' : layout === 'four' ? 'sm:grid-cols-2 sm:auto-rows-[minmax(12rem,auto)]' : 'sm:grid-cols-3 sm:auto-rows-[minmax(10rem,auto)]'
  const featured = layout === 'featured-right' || layout === 'featured-left'
  const updateSlot = (index, item) => { const next = [...items]; next[index] = item; updateAttributes({ items: next }) }
  return <NodeViewWrapper className={`group/grid relative my-5 block w-full min-w-0 max-w-full rounded-[1.4rem] p-2 transition-shadow ${selected ? 'shadow-[0_0_0_3px_var(--admin-brand)]' : 'shadow-[0_0_0_1px_var(--admin-border)]'}`} contentEditable={false}>
    <AppButton type="button" onClick={deleteNode} className="absolute -top-3 end-3 z-30 grid size-8 place-items-center rounded-lg bg-red-600 text-white opacity-0 shadow-lg transition-opacity group-hover/grid:opacity-100 group-focus-within/grid:opacity-100" aria-label={copy.deleteGrid}><Trash2 size={15} /></AppButton>
    <div className={`grid w-full min-w-0 gap-x-3 gap-y-3 ${layoutClass}`}>{items.map((item, index) => {
      const isFeatured = featured && index === 0
      const featuredPosition = !featured ? '' : isFeatured ? (layout === 'featured-left' ? 'sm:col-start-1 sm:col-span-2 sm:row-start-1 sm:row-span-2' : 'sm:col-start-2 sm:col-span-2 sm:row-start-1 sm:row-span-2') : `${layout === 'featured-left' ? 'sm:col-start-3' : 'sm:col-start-1'} ${index === 1 ? 'sm:row-start-1' : 'sm:row-start-2'} sm:h-full`
      return <div key={index} data-grid-slot-index={index} className={`group/slot relative min-h-40 min-w-0 max-w-full rounded-2xl bg-[#e7edf5] dark:bg-admin-control-soft ${item?.kind === 'text' ? 'z-10 overflow-visible focus-within:z-20' : 'overflow-hidden'} ${featured ? featuredPosition : 'sm:h-full'}`}>
        {item?.kind === 'text' ? <div className="flex h-full min-h-40 flex-col gap-2 rounded-2xl border border-admin-border bg-[#e7edf5] p-3 dark:bg-(--editor-input)">
          <div className="flex items-center justify-between gap-2 text-admin-muted"><span className="flex items-center gap-1.5 text-xs font-semibold"><FileText size={15} />{copy.addContent}</span><AppButton type="button" onClick={() => updateSlot(index, null)} className="grid size-7 place-items-center rounded-lg transition-colors hover:bg-red-600/15 hover:text-red-500" aria-label={copy.remove}><Trash2 size={15} /></AppButton></div>
          <div data-grid-cell-editor className="flex min-h-28 flex-1 cursor-text flex-col" onClick={(event) => { const editable = event.currentTarget.querySelector('[contenteditable="true"]'); if (editable && !editable.contains(event.target)) cellEditors.current.get(index)?.commands.focus('end') }}>
            <RichTextEditor value={item.html ?? legacyGridText(item.text)} onChange={(html) => updateSlot(index, { kind: 'text', html })} readOnly={editor.options.editable === false} onEditorActivity={extension.options.onCellEditorActivity} onEditorReady={(cellEditor) => { if (!cellEditor) { cellEditors.current.delete(index); return } cellEditors.current.set(index, cellEditor); if (pendingFocusCell.current === index) { pendingFocusCell.current = null; requestAnimationFrame(() => { if (!cellEditor.isDestroyed) cellEditor.commands.focus('start') }) } }} hideToolbar placeholder={copy.contentPlaceholder} className="flex min-w-0 flex-1 flex-col" />
          </div>
        </div> : item?.src || item?.youtubeId ? <><div className="size-full min-h-0 min-w-0 overflow-hidden"><GridMediaItem item={item} /></div><div className="absolute top-2 end-2 z-20 flex gap-1 rounded-lg bg-black/55 p-1 opacity-0 backdrop-blur-sm transition-opacity group-hover/slot:opacity-100 group-focus-within/slot:opacity-100">{item.mediaType !== 'audio' && <AppButton type="button" onClick={() => extension.options.onEditSlot(item, getPos(), index)} className="grid size-7 place-items-center rounded-md text-white hover:bg-white/20" aria-label={copy.editMedia}><Pencil size={14} /></AppButton>}<AppButton type="button" onClick={() => updateSlot(index, null)} className="grid size-7 place-items-center rounded-md text-white hover:bg-red-600" aria-label={copy.remove}><Trash2 size={14} /></AppButton></div></> : <div className="absolute inset-0.5 flex flex-col items-center justify-center gap-2 rounded-[.875rem] border-2 border-dashed border-[#bdcce0] p-3 text-admin-muted dark:border-admin-border">
          <AppButton type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => extension.options.onEditSlot(null, getPos(), index)} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors hover:bg-admin-brand-soft hover:text-admin-brand"><Plus size={18} />{copy.addMedia}</AppButton>
          <AppButton type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => { pendingFocusCell.current = index; updateSlot(index, { kind: 'text', html: '<p></p>' }) }} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors hover:bg-admin-brand-soft hover:text-admin-brand"><FileText size={18} />{copy.addContent}</AppButton>
        </div>}
      </div>
    })}</div>
  </NodeViewWrapper>
}

function Tool({ label, Icon, active = false, disabled = false, onClick }) {
  return <AppButton type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={onClick} className={`${toolClass} ${active ? 'border-admin-brand bg-admin-brand text-white' : 'border-admin-border bg-admin-card text-admin-muted hover:border-admin-brand hover:bg-admin-brand-soft hover:text-admin-brand'}`}><Icon size={16} /></AppButton>
}

function EditorDialog({ title, children, confirm, cancel, onConfirm, onClose, modal = false }) {
  const { closing, close } = usePopupTransition(onClose)
  const dialogRef = useModalFocus({ active: modal, onClose: close })
  if (!modal) return <div className={`absolute inset-x-2 top-full z-30 mt-2 rounded-xl border border-admin-border bg-admin-card p-3 shadow-[0_16px_38px_rgba(15,23,42,.2)] ${popupPanelMotion(closing)}`} role="dialog" aria-label={title} onMouseDown={(event) => event.stopPropagation()}><div className="mb-3 flex items-center justify-between gap-3"><strong className="text-xs text-admin-heading">{title}</strong><AppButton type="button" onClick={() => close()} className="grid size-7 place-items-center rounded-lg text-admin-muted hover:bg-admin-brand-soft hover:text-admin-brand" aria-label={cancel}><X size={15} /></AppButton></div>{children}<div className="mt-3 flex justify-end gap-2"><AppButton type="button" onClick={() => close()} className="min-h-9 rounded-lg border border-admin-border px-3 text-xs text-admin-muted">{cancel}</AppButton><AppButton type="button" onClick={() => close(onConfirm)} className="min-h-9 rounded-lg bg-admin-brand px-3 text-xs font-semibold text-white">{confirm}</AppButton></div></div>
  const modalDialog = <div ref={dialogRef} tabIndex={-1} className={`flex w-[min(42rem,calc(100vw-2rem))] max-h-[calc(100svh-2rem)] flex-col overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-2xl ${popupPanelMotion(closing)}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()}><header className="flex min-h-12 shrink-0 items-center justify-between gap-3 border-b border-admin-border px-4 py-2"><strong className="text-xs text-admin-heading">{title}</strong><AppButton type="button" onClick={() => close()} className="grid size-8 place-items-center rounded-lg border border-admin-border text-admin-muted transition hover:border-admin-brand hover:bg-admin-brand-soft hover:text-admin-brand" aria-label={cancel}><X size={15} /></AppButton></header><div className="min-h-0 overflow-y-auto p-4">{children}</div><footer className="flex min-h-12 shrink-0 items-center justify-end gap-2 border-t border-admin-border px-4 py-2"><AppButton type="button" onClick={() => close()} className="min-h-8 rounded-lg border border-admin-border px-3 text-xs text-admin-muted">{cancel}</AppButton><AppButton type="button" onClick={() => close(onConfirm)} className="min-h-8 rounded-lg bg-admin-brand px-3 text-xs font-semibold text-white">{confirm}</AppButton></footer></div>
  return createPortal(<div className={`${editorStyles} fixed inset-0 z-[170] grid touch-none place-items-center overflow-y-auto overscroll-none bg-[rgb(8_12_20_/.52)] p-4 backdrop-blur-[10px] backdrop-saturate-[.82] ${popupBackdropMotion(closing)}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>{modalDialog}</div>, document.body)
}

function MediaPickerField({ label, kind, value, replace, remove, onFile, onRemove, full = false, disabled = false, hideHelp = false }) {
  const [pickingMedia, setPickingMedia] = useState(false)
  const language = getLanguage()
  const mediaContent = language === 'en' ? englishMedia : language === 'ps' ? pashtoMedia : dariMedia
  const Icon = kind === 'video' ? FileVideo : ImagePlus
  const selectMedia = (media) => { onFile(media); setPickingMedia(false) }
  return <div className={`grid gap-1.5 text-xs text-admin-muted ${full ? 'sm:col-span-2' : ''} ${disabled ? 'opacity-50' : ''}`} aria-disabled={disabled || undefined}><span>{label}</span>{value ? <div className="relative min-h-28 overflow-hidden rounded-xl border border-(--editor-field-border) bg-(--editor-input)">
    {kind === 'image' && <img src={value} alt="" className="absolute inset-0 size-full object-cover" />}
    {kind === 'video' && <video src={value} muted preload="metadata" className="absolute inset-0 size-full object-cover" />}
    <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 pt-10 pb-3"><AppButton type="button" disabled={disabled} onClick={() => setPickingMedia(true)} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/25 bg-white/15 px-3 text-[.65rem] font-semibold text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-white/25 disabled:cursor-not-allowed"><Replace size={13} />{replace}</AppButton><AppButton type="button" onClick={onRemove} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-red-300/50 bg-red-600/75 px-3 text-[.65rem] font-semibold text-white backdrop-blur-sm transition hover:bg-red-600"><Trash2 size={13} />{remove}</AppButton></div>
  </div> : <AppButton type="button" disabled={disabled} onClick={() => setPickingMedia(true)} className="grid min-h-28 w-full place-items-center content-center gap-1.5 rounded-xl border-2 border-dashed border-(--editor-field-border) bg-(--editor-input) p-4 text-center transition hover:border-admin-brand hover:bg-admin-brand-soft disabled:cursor-not-allowed disabled:hover:border-(--editor-field-border) disabled:hover:bg-(--editor-input)"><Icon size={26} className="text-admin-brand" /><strong className="max-w-full truncate text-xs text-admin-heading">{mediaContent.picker.fieldChoose}</strong>{!hideHelp && <span className="text-[.65rem] text-admin-muted">{mediaContent.picker.fieldHelp}</span>}</AppButton>}{pickingMedia && <MediaPickerModal content={mediaContent} acceptedKinds={[kind]} onClose={() => setPickingMedia(false)} onSelect={selectMedia} />}</div>
}

function MediaTypePicker({ label, value, copy, onChange }) {
  const [open, setOpen] = useState(false)
  const options = [{ value: 'image', label: copy.image, Icon: ImagePlus }, { value: 'video', label: copy.video, Icon: FileVideo }]
  const selected = options.find((option) => option.value === value) || options[0]
  const SelectedIcon = selected.Icon
  return <div className="relative grid gap-1.5 text-xs text-admin-muted sm:col-span-2"><span>{label}</span><AppButton type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl border bg-(--editor-input) px-3.5 text-start font-semibold text-admin-heading transition duration-150 ${open ? 'border-admin-brand shadow-[0_0_0_3px_var(--admin-brand-soft)]' : 'border-admin-border hover:border-admin-brand'}`}><span className="grid size-7 place-items-center rounded-lg bg-admin-brand-soft text-admin-brand"><SelectedIcon size={16} /></span><span className="flex-1">{selected.label}</span><ChevronDown size={16} className={`text-admin-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`} /></AppButton><div role="listbox" aria-hidden={!open} inert={!open} className={`absolute inset-x-0 top-full z-40 mt-2 grid gap-1 rounded-xl border border-admin-border bg-admin-card p-1.5 shadow-[0_16px_38px_rgba(15,23,42,.22)] ${dropdownMotion(open)}`}>{options.map(({ value: optionValue, label: optionLabel, Icon }) => <AppButton key={optionValue} type="button" role="option" aria-selected={value === optionValue} onClick={() => { onChange(optionValue); setOpen(false) }} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-start text-xs font-semibold transition ${value === optionValue ? 'bg-admin-brand-soft text-admin-brand' : 'text-admin-heading hover:bg-admin-control-soft hover:text-admin-brand'}`}><Icon size={17} /><span className="flex-1">{optionLabel}</span>{value === optionValue && <Check size={15} />}</AppButton>)}</div></div>
}

function HeadingIconPicker({ copy, onSelect, open }) {
  const [category, setCategory] = useState(headingIconCategories[0].key)
  const selected = headingIconCategories.find((item) => item.key === category) || headingIconCategories[0]
  return <div aria-hidden={!open} inert={!open} className={`absolute inset-x-2 top-full z-30 mt-2 rounded-xl border border-admin-border bg-admin-card p-2.5 shadow-[0_16px_38px_rgba(15,23,42,.22)] ${dropdownMotion(open)}`}><div className="mb-2 flex gap-1 overflow-x-auto pb-1" role="tablist" aria-label={copy.headingIcon}>{headingIconCategories.map((item) => <AppButton key={item.key} type="button" role="tab" aria-selected={category === item.key} title={copy[`iconCategory${item.key}`]} onMouseDown={(event) => event.preventDefault()} onClick={() => setCategory(item.key)} className={`flex min-w-max items-center gap-1.5 rounded-lg px-2.5 py-2 text-[.65rem] font-semibold transition ${category === item.key ? 'bg-admin-brand text-white' : 'bg-admin-control-soft text-admin-muted hover:bg-admin-brand-soft hover:text-admin-brand'}`}><span className="text-base">{item.icon}</span><span>{copy[`iconCategory${item.key}`]}</span></AppButton>)}</div><div className="grid max-h-48 grid-cols-7 gap-1 overflow-y-auto sm:grid-cols-10" role="tabpanel">{selected.icons.map((icon, index) => <AppButton key={`${icon}-${index}`} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => onSelect(icon)} className="grid size-9 place-items-center rounded-lg border border-transparent text-lg transition-colors hover:border-admin-brand/40 hover:bg-admin-brand-soft">{icon}</AppButton>)}</div></div>
}

function OpportunityRichTextEditor({ value, onChange, language: requestedLanguage, interfaceLanguage, placeholder, readOnly = false, disabled = false, hideToolbar = false, onEditorActivity, onEditorReady, className = '' }) {
  const language = requestedLanguage || getLanguage(); const copy = translations[interfaceLanguage || getLanguage()] || translations.prs
  const locked = readOnly || disabled
  const emptyAttachment = { mediaType: 'image', src: '', youtubeId: '', youtubeUrl: '', name: '', title: '', caption: '', alt: '', author: '', avatar: '', poster: '', mimeType: '' }
  const mobileToolbarRef = useRef(null)
  const [panel, setPanel] = useState(null); const [mobileToolCategory, setMobileToolCategory] = useState(null); const [lastMobileToolCategory, setLastMobileToolCategory] = useState(null); const [linkValue, setLinkValue] = useState(''); const [pendingSelection, setPendingSelection] = useState(null); const [pendingIconSelection, setPendingIconSelection] = useState(null); const [buttonValue, setButtonValue] = useState({ label: '', href: '' }); const [attachment, setAttachment] = useState(emptyAttachment); const [editingMediaPos, setEditingMediaPos] = useState(null); const [editingGridSlot, setEditingGridSlot] = useState(null)
  const [focusedCellEditor, setFocusedCellEditor] = useState(null)
  const [, setToolbarRevision] = useState(0)
  const [displayedPopover, setDisplayedPopover] = useState(null)
  useEffect(() => {
    const isPopover = ['icons', 'columns', 'mediaGrid'].includes(panel)
    const timer = window.setTimeout(() => setDisplayedPopover(isPopover ? panel : null), isPopover || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : dropdownExitDuration)
    return () => window.clearTimeout(timer)
  }, [panel])
  const openMediaEditor = (attrs, position) => { setFocusedCellEditor(null); setAttachment({ ...emptyAttachment, ...attrs, youtubeUrl: attrs.youtubeId ? `https://youtu.be/${attrs.youtubeId}` : '' }); setEditingMediaPos(position); setPanel('attachment') }
  const openGridSlotEditor = (attrs, position, index) => { setFocusedCellEditor(null); setAttachment({ ...emptyAttachment, ...(attrs || {}), youtubeUrl: attrs?.youtubeId ? `https://youtu.be/${attrs.youtubeId}` : '' }); setEditingMediaPos(null); setEditingGridSlot({ position, index }); setPanel('attachment') }
  const registerCellEditor = onEditorActivity || ((current) => { setFocusedCellEditor(current); setToolbarRevision((revision) => revision + 1) })
  const direction = language === 'en' ? 'ltr' : 'rtl'
  const editor = useEditor({ extensions: editorExtensions(copy, language, openMediaEditor, openGridSlotEditor, placeholder, registerCellEditor), content: sanitizeRichText(value || ''), editable: !locked, immediatelyRender: false, editorProps: { attributes: { dir: direction, class: `cms-opportunity-prose ${hideToolbar ? 'min-h-28 max-h-72 flex-1 px-1 py-1 caret-admin-brand!' : 'min-h-40 max-h-72 px-4 py-3 caret-admin-brand'} overflow-y-auto text-start text-sm font-normal leading-7 text-admin-heading outline-none ${editorScrollbar} ${editorDivider}` } }, onFocus: ({ editor: current }) => { if (onEditorActivity) onEditorActivity(current); else { setFocusedCellEditor(null); setToolbarRevision((revision) => revision + 1) } }, onSelectionUpdate: ({ editor: current }) => { if (onEditorActivity && current.isFocused) onEditorActivity(current); else if (!onEditorActivity && current.isFocused) setToolbarRevision((revision) => revision + 1) }, onUpdate: ({ editor: current }) => onChange(current.getHTML()) })
  useEffect(() => { if (editor && value !== editor.getHTML()) editor.commands.setContent(sanitizeRichText(value || ''), { emitUpdate: false }) }, [editor, value])
  useEffect(() => { editor?.setEditable(!locked) }, [editor, locked])
  useEffect(() => { editor?.view.dom.setAttribute('dir', direction) }, [direction, editor])
  useEffect(() => { if (editor) { onEditorReady?.(editor); return () => onEditorReady?.(null) } }, [editor, onEditorReady])
  useEffect(() => {
    const closeMobileLists = (event) => {
      if (mobileToolbarRef.current?.contains(event.target)) return
      setMobileToolCategory(null)
      setPanel((current) => ['icons', 'columns', 'mediaGrid'].includes(current) ? null : current)
    }
    document.addEventListener('pointerdown', closeMobileLists)
    return () => document.removeEventListener('pointerdown', closeMobileLists)
  }, [])
  if (!editor) return <div className="min-h-72 animate-pulse rounded-xl bg-(--editor-field)" />
  const activeEditor = focusedCellEditor && !focusedCellEditor.isDestroyed ? focusedCellEditor : editor

  const openLink = () => { const { from, to } = activeEditor.state.selection; setPendingSelection({ from, to }); setLinkValue(activeEditor.getAttributes('link').href || ''); setPanel('link') }
  const saveLink = () => { const href = linkValue.trim(); const chain = activeEditor.chain().focus(); if (pendingSelection) chain.setTextSelection(pendingSelection); if (href) chain.setLink({ href }).run(); else chain.unsetLink().run(); setPendingSelection(null); setPanel(null) }
  const saveButton = () => { const label = buttonValue.label.trim(); const href = buttonValue.href.trim(); if (label && href) activeEditor.chain().focus().insertContent({ type: 'actionButton', attrs: { label, href } }).run(); setPanel(null); setButtonValue({ label: '', href: '' }) }
  const chooseAttachmentFile = (media) => { setAttachment((current) => { revokeLocalUpload(current.src); return { ...current, mediaType: media.type, src: media.url, youtubeId: '', youtubeUrl: '', name: media.name, title: current.title || media.name.replace(/\.[^.]+$/, ''), mimeType: media.url.match(/^data:([^;,]+)/)?.[1] || '' } }) }
  const chooseAttachmentImage = (key, media) => { setAttachment((current) => { revokeLocalUpload(current[key]); return { ...current, [key]: media.url } }) }
  const insertAttachment = () => { const youtubeId = attachment.mediaType === 'video' ? normalizeYouTubeId(attachment.youtubeUrl) || attachment.youtubeId : ''; if (!attachment.src && !youtubeId) return; const storedAttachment = Object.fromEntries(Object.entries(attachment).filter(([key]) => key !== 'youtubeUrl')); const attrs = attachment.mediaType === 'image' ? { ...storedAttachment, alt: attachment.title, caption: attachment.title } : { ...storedAttachment, youtubeId, src: youtubeId ? '' : attachment.src }; if (editingGridSlot) editor.chain().focus().command(({ tr, state }) => { const gridNode = state.doc.nodeAt(editingGridSlot.position); if (!gridNode) return false; const items = [...gridNode.attrs.items]; items[editingGridSlot.index] = attrs; tr.setNodeMarkup(editingGridSlot.position, undefined, { ...gridNode.attrs, items }); return true }).run(); else if (editingMediaPos !== null) editor.chain().focus().command(({ tr }) => { tr.setNodeMarkup(editingMediaPos, undefined, attrs); return true }).run(); else activeEditor.chain().focus().insertContent({ type: 'mediaBlock', attrs }).run(); setAttachment(emptyAttachment); setEditingMediaPos(null); setEditingGridSlot(null); setPanel(null) }
  const insertMediaGrid = (layout, slots) => { activeEditor.chain().focus().insertContent({ type: 'mediaGrid', attrs: { layout, items: Array.from({ length: slots }, () => null) } }).run(); setPanel(null) }
  const setColumns = (columns) => { const listType = activeEditor.isActive('orderedList') ? 'orderedList' : activeEditor.isActive('bulletList') ? 'bulletList' : null; const chain = activeEditor.chain().focus(); if (listType) chain.updateAttributes(listType, { columns }).run(); else chain.toggleBulletList().updateAttributes('bulletList', { columns }).run(); setPanel(null) }
  const openHeadingIcons = () => { const { from, to } = activeEditor.state.selection; setPendingIconSelection({ from, to }); setPanel(panel === 'icons' ? null : 'icons') }
  const setHeadingIcon = (icon) => { if (pendingIconSelection) activeEditor.commands.setTextSelection(pendingIconSelection); const chain = activeEditor.chain().focus(); if (activeEditor.isActive('heading')) chain.updateAttributes('heading', { icon }).run(); else if (icon) chain.toggleHeading({ level: 2 }).updateAttributes('heading', { icon }).run(); setPendingIconSelection(null); setPanel(null) }
  const alignTools = language === 'en' ? [[copy.alignLeft, AlignLeft, 'left'], [copy.alignCenter, AlignCenter, 'center'], [copy.alignRight, AlignRight, 'right']] : [[copy.alignRight, AlignRight, 'right'], [copy.alignCenter, AlignCenter, 'center'], [copy.alignLeft, AlignLeft, 'left']]
  const tools = [
    [copy.bold, Bold, activeEditor.isActive('bold'), false, () => activeEditor.chain().focus().toggleBold().run()], [copy.italic, Italic, activeEditor.isActive('italic'), false, () => activeEditor.chain().focus().toggleItalic().run()], [copy.underline, UnderlineIcon, activeEditor.isActive('underline'), false, () => activeEditor.chain().focus().toggleUnderline().run()],
    [copy.link, Link2, activeEditor.isActive('link'), false, openLink], [copy.heading2, Heading2, activeEditor.isActive('heading', { level: 2 }), false, () => activeEditor.chain().focus().toggleHeading({ level: 2 }).run()], [copy.heading3, Heading3, activeEditor.isActive('heading', { level: 3 }), false, () => activeEditor.chain().focus().toggleHeading({ level: 3 }).run()],
    [copy.headingIcon, Shapes, Boolean(activeEditor.getAttributes('heading').icon), false, openHeadingIcons], [copy.highlight, Highlighter, activeEditor.isActive('highlightBox'), false, () => activeEditor.chain().focus().toggleWrap('highlightBox').run()], [copy.divider, Minus, false, false, () => activeEditor.chain().focus().setHorizontalRule().run()], [copy.bulletList, List, activeEditor.isActive('bulletList'), false, () => activeEditor.chain().focus().toggleBulletList().run()], [copy.numberedList, ListOrdered, activeEditor.isActive('orderedList'), false, () => activeEditor.chain().focus().toggleOrderedList().run()], [copy.listColumns, Columns3, false, false, () => setPanel(panel === 'columns' ? null : 'columns')],
    ...alignTools.map(([label, Icon, alignment]) => [label, Icon, activeEditor.isActive({ textAlign: alignment }), false, () => activeEditor.chain().focus().setTextAlign(alignment).run()]), [copy.button, MousePointerClick, false, false, () => setPanel('button')], [copy.mediaGrid, LayoutGrid, false, false, () => setPanel(panel === 'mediaGrid' ? null : 'mediaGrid')], [copy.undo, Undo2, false, !activeEditor.can().undo(), () => activeEditor.chain().focus().undo().run()], [copy.redo, Redo2, false, !activeEditor.can().redo(), () => activeEditor.chain().focus().redo().run()], [copy.attach, Paperclip, false, false, () => { setAttachment(emptyAttachment); setEditingMediaPos(null); setEditingGridSlot(null); setPanel('attachment') }],
  ]
  const toolGroups = [tools.slice(0, 4), tools.slice(4, 9), tools.slice(9, 12), tools.slice(12, 15), tools.slice(15, 17), tools.slice(17)]
  const mobileToolCategories = [
    { id: 'formatting', label: copy.toolbarFormatting, Icon: Bold, tools: tools.slice(0, 9) },
    { id: 'lists', label: copy.toolbarLists, Icon: List, tools: tools.slice(9, 12) },
    { id: 'alignment', label: copy.toolbarAlignment, Icon: AlignCenter, tools: tools.slice(12, 15) },
    { id: 'insert', label: copy.toolbarInsert, Icon: Plus, tools: [tools[15], tools[16], tools[19]] },
    { id: 'history', label: copy.toolbarHistory, Icon: Undo2, tools: tools.slice(17, 19) },
  ]
  const runToolbarAction = (onClick) => {
    setMobileToolCategory(null)
    setPanel(null)
    onClick()
  }

  const inputClass = 'min-h-10 rounded-lg border border-admin-border bg-(--editor-input) px-3 text-sm text-admin-heading outline-none focus:border-admin-brand'
  return <div className={`${editorStyles} ${richTextActionButtonStyles} overflow-visible ${hideToolbar ? `bg-transparent ${cellCaretStyles}` : 'rounded-xl border border-(--editor-field-border) bg-(--editor-input) focus-within:border-admin-brand focus-within:shadow-[0_0_0_3px_var(--admin-brand-soft)]'} ${disabled ? 'opacity-60' : ''} ${className}`} aria-disabled={disabled || undefined} onClickCapture={(event) => { if (locked && event.target.closest('button')) { event.preventDefault(); event.stopPropagation() } }}><div ref={mobileToolbarRef} className={hideToolbar ? "relative" : "relative rounded-t-xl border-b border-admin-border bg-(--editor-field) p-2"}>{!hideToolbar && <><div className="grid grid-cols-5 gap-1.5 xl:hidden">{mobileToolCategories.map(({ id, label, Icon }) => <AppButton key={id} type="button" disabled={locked} title={label} aria-label={label} aria-expanded={mobileToolCategory === id} onClick={() => { setPanel(null); setLastMobileToolCategory(id); setMobileToolCategory((current) => current === id ? null : id) }} className={`grid min-h-10 min-w-0 place-items-center rounded-lg border transition ${mobileToolCategory === id ? 'border-admin-brand bg-admin-brand text-white' : 'border-admin-border bg-admin-control-soft text-admin-muted'}`}><Icon size={17} /></AppButton>)}</div><div aria-hidden={!mobileToolCategory} inert={!mobileToolCategory} className={`absolute inset-x-2 top-full z-20 mt-2 grid grid-cols-4 gap-1 rounded-xl border border-admin-border bg-admin-card p-2 shadow-[0_16px_38px_rgba(15,23,42,.22)] sm:grid-cols-6 xl:hidden ${dropdownMotion(Boolean(mobileToolCategory))}`}>{mobileToolCategories.find((category) => category.id === (mobileToolCategory || lastMobileToolCategory))?.tools.map(([label, Icon, active, toolDisabled, onClick]) => <Tool key={label} label={label} Icon={Icon} active={active} disabled={locked || toolDisabled} onClick={() => runToolbarAction(onClick)} />)}</div><div className="hidden flex-nowrap gap-2 xl:flex">{toolGroups.map((group, groupIndex) => <div key={groupIndex} className="flex w-auto flex-wrap gap-1 rounded-[.65rem] border border-admin-border/70 bg-admin-control-soft p-1 shadow-[inset_0_1px_0_rgba(255,255,255,.04)]">{group.map(([label, Icon, active, toolDisabled, onClick]) => <Tool key={label} label={label} Icon={Icon} active={active} disabled={locked || toolDisabled} onClick={() => runToolbarAction(onClick)} />)}</div>)}</div></>}
    {panel === 'link' && <EditorDialog title={copy.linkTitle} confirm={copy.apply} cancel={copy.cancel} onConfirm={saveLink} onClose={() => setPanel(null)}><label className="grid gap-1.5 text-xs text-admin-muted"><span>{copy.linkUrl}</span><input autoFocus dir="ltr" value={linkValue} onChange={(event) => setLinkValue(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); saveLink() } }} placeholder="https://example.com" className={inputClass} /></label></EditorDialog>}
    {panel === 'button' && <EditorDialog title={copy.buttonTitle} confirm={copy.insert} cancel={copy.cancel} onConfirm={saveButton} onClose={() => setPanel(null)}><div className="grid gap-3"><label className="grid gap-1.5 text-xs text-admin-muted"><span>{copy.buttonLabel}</span><input autoFocus value={buttonValue.label} onChange={(event) => setButtonValue((current) => ({ ...current, label: event.target.value }))} className={inputClass} /></label><label className="grid gap-1.5 text-xs text-admin-muted"><span>{copy.buttonLink}</span><input dir="ltr" value={buttonValue.href} onChange={(event) => setButtonValue((current) => ({ ...current, href: event.target.value }))} placeholder="https://example.com" className={inputClass} /></label></div></EditorDialog>}
    {panel === 'attachment' && <EditorDialog modal title={copy.mediaTitle} confirm={copy.insert} cancel={copy.cancel} onConfirm={insertAttachment} onClose={() => setPanel(null)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <MediaTypePicker label={copy.mediaType} value={attachment.mediaType} copy={copy} onChange={(mediaType) => setAttachment({ ...emptyAttachment, mediaType })} />
        <label className="grid gap-1.5 text-xs text-admin-muted sm:col-span-2"><span>{copy.mediaName}</span><input value={attachment.title} onChange={(event) => setAttachment((current) => ({ ...current, title: event.target.value }))} className={inputClass} /></label>
        {attachment.mediaType === 'image' && <MediaPickerField full label={copy.mediaFile} kind="image" value={attachment.src} fileName={attachment.name} accept="image/*" choose={copy.chooseFile} drop={copy.dropFile} replace={copy.replace} remove={copy.remove} onFile={chooseAttachmentFile} onRemove={() => setAttachment((current) => ({ ...current, src: '', name: '', mimeType: '' }))} />}
        {attachment.mediaType === 'video' && <>
          <label className={`grid gap-1.5 text-xs text-admin-muted sm:col-span-2 ${attachment.src ? 'opacity-50' : ''}`}><span>{copy.youtubeUrl}</span><input dir="ltr" inputMode="url" disabled={Boolean(attachment.src)} value={attachment.youtubeUrl} onChange={(event) => setAttachment((current) => ({ ...current, youtubeUrl: event.target.value, youtubeId: '' }))} className={`${inputClass} disabled:cursor-not-allowed`} />{attachment.youtubeUrl && !normalizeYouTubeId(attachment.youtubeUrl) && <span className="text-[.65rem] text-red-600 dark:text-red-300">{copy.youtubeInvalid}</span>}</label>
          <div className="flex items-center gap-3 text-[.65rem] text-admin-muted before:h-px before:flex-1 before:bg-admin-border after:h-px after:flex-1 after:bg-admin-border sm:col-span-2"><span>{copy.orUploadVideo}</span></div>
          <MediaPickerField hideHelp disabled={Boolean(attachment.youtubeUrl)} label={copy.mediaFile} kind="video" value={attachment.src} fileName={attachment.name} replace={copy.replace} remove={copy.remove} onFile={chooseAttachmentFile} onRemove={() => setAttachment((current) => ({ ...current, src: '', name: '', mimeType: '' }))} />
          <MediaPickerField hideHelp label={copy.videoPoster} kind="image" value={attachment.poster} replace={copy.replace} remove={copy.remove} onFile={(file) => chooseAttachmentImage('poster', file)} onRemove={() => setAttachment((current) => ({ ...current, poster: '' }))} />
        </>}
      </div>
    </EditorDialog>}
    {displayedPopover === 'mediaGrid' && <div aria-hidden={panel !== 'mediaGrid'} inert={panel !== 'mediaGrid'} className={`absolute inset-x-2 top-full z-30 mt-2 rounded-xl border border-admin-border bg-admin-card p-3 shadow-[0_16px_38px_rgba(15,23,42,.2)] ${dropdownMotion(panel === 'mediaGrid')}`}><strong className="mb-3 block text-xs text-admin-heading">{copy.chooseGrid}</strong><div className="grid gap-2 sm:grid-cols-5">{[{ id: 'two', slots: 2, cells: 'grid-cols-2' }, { id: 'three', slots: 3, cells: 'grid-cols-3' }, { id: 'four', slots: 4, cells: 'grid-cols-2' }, { id: 'featured-right', slots: 3, cells: 'grid-cols-3 grid-rows-2' }, { id: 'featured-left', slots: 3, cells: 'grid-cols-3 grid-rows-2' }].map((template) => <AppButton key={template.id} type="button" onClick={() => insertMediaGrid(template.id, template.slots)} className="grid gap-2 rounded-xl border border-admin-border bg-(--editor-input) p-2 text-center text-[.65rem] font-semibold text-admin-muted transition hover:border-admin-brand hover:bg-admin-brand-soft hover:text-admin-brand"><span className={`grid h-14 ${template.id === 'three' ? 'gap-1.5' : 'gap-1'} ${template.cells}`}>{Array.from({ length: template.slots }, (_, index) => { const featuredPreview = template.id.startsWith('featured'); const position = !featuredPreview ? '' : index === 0 ? (template.id === 'featured-left' ? 'col-start-1 col-span-2 row-start-1 row-span-2' : 'col-start-2 col-span-2 row-start-1 row-span-2') : `${template.id === 'featured-left' ? 'col-start-3' : 'col-start-1'} ${index === 1 ? 'row-start-1' : 'row-start-2'}`; return <i key={index} className={`rounded bg-admin-border ${position}`} /> })}</span><span>{copy[template.id.replace('-', '')]}</span></AppButton>)}</div></div>}
    {displayedPopover === 'icons' && <HeadingIconPicker copy={copy} onSelect={setHeadingIcon} open={panel === 'icons'} />}
    {displayedPopover === 'columns' && <div aria-hidden={panel !== 'columns'} inert={panel !== 'columns'} className={`absolute start-2 top-full z-30 mt-2 flex gap-1 rounded-xl border border-admin-border bg-admin-card p-2 shadow-[0_16px_38px_rgba(15,23,42,.2)] ${dropdownMotion(panel === 'columns')}`}>{[1, 2, 3].map((columns) => <AppButton key={columns} type="button" onClick={() => setColumns(columns)} className="min-h-9 rounded-lg border border-admin-border px-3 text-xs font-semibold text-admin-heading hover:border-admin-brand hover:text-admin-brand">{columns} {copy.columns}</AppButton>)}</div>}
  </div><EditorContent editor={editor} className={hideToolbar ? 'flex flex-1 flex-col' : undefined} /></div>
}

function RecoveryEditor({ value, onChange, readOnly = false, disabled = false, className = '' }) {
  const inputRef = useRef(null)
  useEffect(() => { if (inputRef.current && document.activeElement !== inputRef.current) inputRef.current.innerHTML = sanitizeRichText(value || '') }, [value])
  return <div className={`${editorStyles} ${richTextActionButtonStyles} rounded-xl border border-(--editor-field-border) bg-(--editor-input) ${disabled ? 'opacity-60' : ''} ${className}`}><div ref={inputRef} dir="auto" contentEditable={!readOnly && !disabled} suppressContentEditableWarning onInput={(event) => onChange(event.currentTarget.innerHTML)} className={`cms-opportunity-prose min-h-40 max-h-72 overflow-y-auto px-4 py-3 text-sm leading-7 text-admin-heading outline-none ${editorScrollbar} ${editorDivider}`} /></div>
}

class EditorBoundary extends Component { constructor(props) { super(props); this.state = { failed: false } } static getDerivedStateFromError() { return { failed: true } } render() { return this.state.failed ? <RecoveryEditor {...this.props} /> : this.props.children } }
export default function RichTextEditor({ value, defaultValue = '', onChange, ...props }) {
  const controlled = value !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue)
  const currentValue = controlled ? value : internalValue
  const handleChange = (nextValue) => { if (!controlled) setInternalValue(nextValue); onChange?.(nextValue) }
  return <EditorBoundary value={currentValue} onChange={handleChange} {...props}><OpportunityRichTextEditor value={currentValue} onChange={handleChange} {...props} /></EditorBoundary>
}
