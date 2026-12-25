/**
 * @hiai-gg/hiai-ui/editor — i18n label dictionaries (EN / PT / RU)
 * Decouples the extracted DocsMint editor from Paraglide so any consumer app can use it.
 */
export interface EditorLabels {
	placeholder: string;
	bold: string;
	italic: string;
	underline: string;
	strike: string;
	code: string;
	codeBlock: string;
	heading1: string;
	heading2: string;
	heading3: string;
	bulletList: string;
	orderedList: string;
	taskList: string;
	blockquote: string;
	table: string;
	link: string;
	image: string;
	alignLeft: string;
	alignCenter: string;
	alignRight: string;
	highlight: string;
	undo: string;
	redo: string;
	visualMode: string;
	markdownMode: string;
	jsonMode: string;
	copy: string;
	copied: string;
	save: string;
	saving: string;
	saved: string;
	titlePlaceholder: string;
}

export const EDITOR_LABELS_EN: EditorLabels = {
	placeholder: 'Start writing...',
	bold: 'Bold',
	italic: 'Italic',
	underline: 'Underline',
	strike: 'Strikethrough',
	code: 'Inline code',
	codeBlock: 'Code block',
	heading1: 'Heading 1',
	heading2: 'Heading 2',
	heading3: 'Heading 3',
	bulletList: 'Bullet list',
	orderedList: 'Numbered list',
	taskList: 'Task list',
	blockquote: 'Quote',
	table: 'Insert table',
	link: 'Insert link',
	image: 'Insert image',
	alignLeft: 'Align left',
	alignCenter: 'Align center',
	alignRight: 'Align right',
	highlight: 'Highlight',
	undo: 'Undo',
	redo: 'Redo',
	visualMode: 'Visual',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'Copy',
	copied: 'Copied',
	save: 'Save',
	saving: 'Saving...',
	saved: 'Saved',
	titlePlaceholder: 'Untitled document',
};

export const EDITOR_LABELS_PT: EditorLabels = {
	placeholder: 'Comece a escrever...',
	bold: 'Negrito',
	italic: 'Itálico',
	underline: 'Sublinhado',
	strike: 'Tachado',
	code: 'Código inline',
	codeBlock: 'Bloco de código',
	heading1: 'Título 1',
	heading2: 'Título 2',
	heading3: 'Título 3',
	bulletList: 'Lista com marcadores',
	orderedList: 'Lista numerada',
	taskList: 'Lista de tarefas',
	blockquote: 'Citação',
	table: 'Inserir tabela',
	link: 'Inserir link',
	image: 'Inserir imagem',
	alignLeft: 'Alinhar à esquerda',
	alignCenter: 'Centralizar',
	alignRight: 'Alinhar à direita',
	highlight: 'Destacar',
	undo: 'Desfazer',
	redo: 'Refazer',
	visualMode: 'Visual',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'Copiar',
	copied: 'Copiado',
	save: 'Salvar',
	saving: 'Salvando...',
	saved: 'Salvo',
	titlePlaceholder: 'Documento sem título',
};

export const EDITOR_LABELS_RU: EditorLabels = {
	placeholder: 'Начните писать...',
	bold: 'Жирный',
	italic: 'Курсив',
	underline: 'Подчёркнутый',
	strike: 'Зачёркнутый',
	code: 'Встроенный код',
	codeBlock: 'Блок кода',
	heading1: 'Заголовок 1',
	heading2: 'Заголовок 2',
	heading3: 'Заголовок 3',
	bulletList: 'Маркированный список',
	orderedList: 'Нумерованный список',
	taskList: 'Список задач',
	blockquote: 'Цитата',
	table: 'Вставить таблицу',
	link: 'Вставить ссылку',
	image: 'Вставить изображение',
	alignLeft: 'По левому краю',
	alignCenter: 'По центру',
	alignRight: 'По правому краю',
	highlight: 'Выделить цветом',
	undo: 'Отменить',
	redo: 'Повторить',
	visualMode: 'Визуальный',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'Копировать',
	copied: 'Скопировано',
	save: 'Сохранить',
	saving: 'Сохранение...',
	saved: 'Сохранено',
	titlePlaceholder: 'Без названия',
};

export type EditorLocale = 'en' | 'pt' | 'ru';

export function resolveEditorLabels(
	locale: EditorLocale = 'en',
	overrides?: Partial<EditorLabels>,
): EditorLabels {
	const base =
		locale === 'pt'
			? EDITOR_LABELS_PT
			: locale === 'ru'
				? EDITOR_LABELS_RU
				: EDITOR_LABELS_EN;
	return overrides ? { ...base, ...overrides } : base;
}
