export type Lang = 'tr' | 'en';
const text = {tr:{
		'lab.charge.question': 'Bugün enerjin nasıl?',
		'lab.slider.ticks': 'Sürgü sesleri',
}, en:{
		'lab.charge.question': 'How’s your energy today?',
		'lab.slider.ticks': 'Slider sounds',
}};
export const useTranslations = (lang: Lang) => (key: keyof typeof text.tr) => text[lang][key];
