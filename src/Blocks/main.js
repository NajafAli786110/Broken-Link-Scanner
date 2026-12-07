import { createRoot } from '@wordpress/element';
import App from "./App";
import './style.scss';

createRoot(document.getElementById('inner-wrapper')).render(
    <div id="main-content">
        <App />
    </div>
);
