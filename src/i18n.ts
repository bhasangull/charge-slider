export type Lang = 'tr' | 'en';
const text = {tr:{
		'lab.charge.body': 'Fiziksel enerjin nasıl?',
		'lab.charge.mind': 'Zihinsel enerjin nasıl?',
		'lab.charge.result': 'Enerji seviyen',
		'lab.charge.physical': 'Fiziksel',
		'lab.charge.mental': 'Zihinsel',
		'lab.charge.next': 'Devam et',
		'lab.charge.back': 'Geri',
		'lab.charge.reset': 'Yeniden başla',
		'lab.slider.ticks': 'Sürgü sesleri',
}, en:{
		'lab.charge.body': 'How’s your physical energy?',
		'lab.charge.mind': 'How’s your mental energy?',
		'lab.charge.result': 'Your energy levels',
		'lab.charge.physical': 'Physical',
		'lab.charge.mental': 'Mental',
		'lab.charge.next': 'Continue',
		'lab.charge.back': 'Back',
		'lab.charge.reset': 'Start over',
		'lab.slider.ticks': 'Slider sounds',
}};
export const useTranslations = (lang: Lang) => (key: keyof typeof text.tr) => text[lang][key];
