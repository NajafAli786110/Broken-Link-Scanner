import { createRoot } from '@wordpress/element';
import App from "./App";

createRoot(document.getElementById('inner-wrapper')).render(
    <div id="main-content">
        <App />
    </div>
);