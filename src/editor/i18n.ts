/**
 * @hiai-gg/hiai-ui/editor — i18n label dictionaries (Top 10 world languages)
 * Keeps EN, PT, RU primary plus ES, FR, ZH, HI, AR, BN, ID.
 * Decouples the extracted DocsMint editor from Paraglide so any consumer app can use it.
 */
import type { WorldLocaleCode } from '../flags/catalog.js';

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

export const EDITOR_LABELS_ES: EditorLabels = {
	placeholder: 'Empieza a escribir...',
	bold: 'Negrita',
	italic: 'Cursiva',
	underline: 'Subrayado',
	strike: 'Tachado',
	code: 'Código en línea',
	codeBlock: 'Bloque de código',
	heading1: 'Encabezado 1',
	heading2: 'Encabezado 2',
	heading3: 'Encabezado 3',
	bulletList: 'Lista con viñetas',
	orderedList: 'Lista numerada',
	taskList: 'Lista de tareas',
	blockquote: 'Cita',
	table: 'Insertar tabla',
	link: 'Insertar enlace',
	image: 'Insertar imagen',
	alignLeft: 'Alinear a la izquierda',
	alignCenter: 'Centrar',
	alignRight: 'Alinear a la derecha',
	highlight: 'Resaltar',
	undo: 'Deshacer',
	redo: 'Rehacer',
	visualMode: 'Visual',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'Copiar',
	copied: 'Copiado',
	save: 'Guardar',
	saving: 'Guardando...',
	saved: 'Guardado',
	titlePlaceholder: 'Documento sin título',
};

export const EDITOR_LABELS_FR: EditorLabels = {
	placeholder: 'Commencez à écrire...',
	bold: 'Gras',
	italic: 'Italique',
	underline: 'Souligné',
	strike: 'Barré',
	code: 'Code en ligne',
	codeBlock: 'Bloc de code',
	heading1: 'Titre 1',
	heading2: 'Titre 2',
	heading3: 'Titre 3',
	bulletList: 'Liste à puces',
	orderedList: 'Liste numérotée',
	taskList: 'Liste de tâches',
	blockquote: 'Citation',
	table: 'Insérer un tableau',
	link: 'Insérer un lien',
	image: 'Insérer une image',
	alignLeft: 'Aligner à gauche',
	alignCenter: 'Centrer',
	alignRight: 'Aligner à droite',
	highlight: 'Surligner',
	undo: 'Annuler',
	redo: 'Rétablir',
	visualMode: 'Visuel',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'Copier',
	copied: 'Copié',
	save: 'Enregistrer',
	saving: 'Enregistrement...',
	saved: 'Enregistré',
	titlePlaceholder: 'Document sans titre',
};

export const EDITOR_LABELS_ZH: EditorLabels = {
	placeholder: '开始输入...',
	bold: '加粗',
	italic: '斜体',
	underline: '下划线',
	strike: '删除线',
	code: '行内代码',
	codeBlock: '代码块',
	heading1: '标题 1',
	heading2: '标题 2',
	heading3: '标题 3',
	bulletList: '无序列表',
	orderedList: '有序列表',
	taskList: '任务列表',
	blockquote: '引用',
	table: '插入表格',
	link: '插入链接',
	image: '插入图片',
	alignLeft: '左对齐',
	alignCenter: '居中对齐',
	alignRight: '右对齐',
	highlight: '高亮',
	undo: '撤销',
	redo: '重做',
	visualMode: '可视化',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: '复制',
	copied: '已复制',
	save: '保存',
	saving: '保存中...',
	saved: '已保存',
	titlePlaceholder: '无标题文档',
};

export const EDITOR_LABELS_HI: EditorLabels = {
	placeholder: 'लिखना शुरू करें...',
	bold: 'बोल्ड',
	italic: 'इटैलिक',
	underline: 'अंडरलाइन',
	strike: 'स्ट्राइकथ्रू',
	code: 'इनलाइन कोड',
	codeBlock: 'कोड ब्लॉक',
	heading1: 'शीर्षक 1',
	heading2: 'शीर्षक 2',
	heading3: 'शीर्षक 3',
	bulletList: 'बुलेट सूची',
	orderedList: 'क्रमांकित सूची',
	taskList: 'कार्य सूची',
	blockquote: 'उद्धरण',
	table: 'तालिका डालें',
	link: 'लिंक डालें',
	image: 'छवि डालें',
	alignLeft: 'बाएँ संरेखित करें',
	alignCenter: 'केंद्र में संरेखित करें',
	alignRight: 'दाएँ संरेखित करें',
	highlight: 'हाइलाइट करें',
	undo: 'पूर्ववत करें',
	redo: 'फिर से करें',
	visualMode: 'विज़ुअल',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'कॉपी करें',
	copied: 'कॉपी हो गया',
	save: 'सहेजें',
	saving: 'सहेजा जा रहा है...',
	saved: 'सहेजा गया',
	titlePlaceholder: 'शीर्षकहीन दस्तावेज़',
};

export const EDITOR_LABELS_AR: EditorLabels = {
	placeholder: 'ابدأ الكتابة...',
	bold: 'عريض',
	italic: 'مائل',
	underline: 'تسطير',
	strike: 'يتوسطه خط',
	code: 'كود مضمّن',
	codeBlock: 'كتلة كود',
	heading1: 'عنوان 1',
	heading2: 'عنوان 2',
	heading3: 'عنوان 3',
	bulletList: 'قائمة نقطية',
	orderedList: 'قائمة مرقمة',
	taskList: 'قائمة مهام',
	blockquote: 'اقتباس',
	table: 'إدراج جدول',
	link: 'إدراج رابط',
	image: 'إدراج صورة',
	alignLeft: 'محاذاة لليسار',
	alignCenter: 'توسيط',
	alignRight: 'محاذاة لليمين',
	highlight: 'تمييز',
	undo: 'تراجع',
	redo: 'إعادة',
	visualMode: 'مرئي',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'نسخ',
	copied: 'تم النسخ',
	save: 'حفظ',
	saving: 'جارٍ الحفظ...',
	saved: 'تم الحفظ',
	titlePlaceholder: 'مستند بدون عنوان',
};

export const EDITOR_LABELS_BN: EditorLabels = {
	placeholder: 'লেখা শুরু করুন...',
	bold: 'বোল্ড',
	italic: 'ইটালিক',
	underline: 'আন্ডারলাইন',
	strike: 'স্ট্রাইকথ্রু',
	code: 'ইনলাইন কোড',
	codeBlock: 'কোড ব্লক',
	heading1: 'শিরোনাম ১',
	heading2: 'শিরোনাম ২',
	heading3: 'শিরোনাম ৩',
	bulletList: 'বুলেট তালিকা',
	orderedList: 'সংখ্যাযুক্ত তালিকা',
	taskList: 'কাজের তালিকা',
	blockquote: 'উদ্ধৃতি',
	table: 'টেবিল যোগ করুন',
	link: 'লিংক যোগ করুন',
	image: 'ছবি যোগ করুন',
	alignLeft: 'বামদিকে সারিবদ্ধ করুন',
	alignCenter: 'মাঝখানে সারিবদ্ধ করুন',
	alignRight: 'ডানদিকে সারিবদ্ধ করুন',
	highlight: 'হাইলাইট',
	undo: 'পূর্বাবস্থায় ফেরান',
	redo: 'পুনরায় করুন',
	visualMode: 'ভিজ্যুয়াল',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'কপি করুন',
	copied: 'কপি হয়েছে',
	save: 'সংরক্ষণ করুন',
	saving: 'সংরক্ষণ হচ্ছে...',
	saved: 'সংরক্ষিত',
	titlePlaceholder: 'শিরোনামহীন নথি',
};

export const EDITOR_LABELS_ID: EditorLabels = {
	placeholder: 'Mulai menulis...',
	bold: 'Tebal',
	italic: 'Miring',
	underline: 'Garis bawah',
	strike: 'Coret',
	code: 'Kode inline',
	codeBlock: 'Blok kode',
	heading1: 'Judul 1',
	heading2: 'Judul 2',
	heading3: 'Judul 3',
	bulletList: 'Daftar berbutir',
	orderedList: 'Daftar bernomor',
	taskList: 'Daftar tugas',
	blockquote: 'Kutipan',
	table: 'Sisipkan tabel',
	link: 'Sisipkan tautan',
	image: 'Sisipkan gambar',
	alignLeft: 'Rata kiri',
	alignCenter: 'Rata tengah',
	alignRight: 'Rata kanan',
	highlight: 'Sorot',
	undo: 'Urungkan',
	redo: 'Ulangi',
	visualMode: 'Visual',
	markdownMode: 'Markdown',
	jsonMode: 'JSON',
	copy: 'Salin',
	copied: 'Disalin',
	save: 'Simpan',
	saving: 'Menyimpan...',
	saved: 'Tersimpan',
	titlePlaceholder: 'Dokumen tanpa judul',
};

export type EditorLocale = WorldLocaleCode;

const EDITOR_LABELS_MAP: Readonly<Record<EditorLocale, EditorLabels>> = {
	en: EDITOR_LABELS_EN,
	pt: EDITOR_LABELS_PT,
	ru: EDITOR_LABELS_RU,
	es: EDITOR_LABELS_ES,
	fr: EDITOR_LABELS_FR,
	zh: EDITOR_LABELS_ZH,
	hi: EDITOR_LABELS_HI,
	ar: EDITOR_LABELS_AR,
	bn: EDITOR_LABELS_BN,
	id: EDITOR_LABELS_ID,
};

export function resolveEditorLabels(
	locale: EditorLocale = 'en',
	overrides?: Partial<EditorLabels>,
): EditorLabels {
	const base = EDITOR_LABELS_MAP[locale] ?? EDITOR_LABELS_EN;
	return overrides ? { ...base, ...overrides } : base;
}
