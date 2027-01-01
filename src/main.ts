import {mount} from 'svelte';
import ChargeSlider from './components/lab/ChargeSlider.svelte';

const locale = new URLSearchParams(location.search).get('lang') === 'tr' ? 'tr' : 'en';
document.documentElement.lang = locale;
mount(ChargeSlider, {target:document.getElementById('app')!,props:{locale}});

