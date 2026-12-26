import './styles/main.css';
import { App } from './ui/App';
const root = document.getElementById('ui')!, stage = document.getElementById('stage')!;
export const app = new App(root, stage);
