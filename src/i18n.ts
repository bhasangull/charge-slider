export type Lang = 'tr' | 'en';
const text = {tr:{
		'lab.charge.question': 'Bugün enerjin nasıl?',
		'lab.charge.reset': 'Yüzde 50’ye dön',
		'lab.slider.ticks': 'Sürgü sesleri',
}, en:{
		'lab.charge.question': 'How’s your energy today?',
		'lab.charge.reset': 'Reset to 50%',
		'lab.slider.ticks': 'Slider sounds',
}};
export const useTranslations = (lang: Lang) => (key: keyof typeof text.tr) => text[lang][key];
