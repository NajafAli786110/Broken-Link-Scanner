import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

// Popup ka kaam: postId lo → apne links khud lao → dikhao.
// App ko links, loading ya error ka kuch pata nahi. Sab yahin.
const LinksModal = ({ postId, onClose }) => {
    const [links, setLinks] = useState([]);          // hamesha ARRAY (note 260)
    const [isLoading, setIsLoading] = useState(true); // popup khulte hi loading
    const [error, setError] = useState(null);        // error ki apni state

    // ── Links lao. postId badle to dobara. ──
    useEffect(() => {
        let ignore = false; // ① race condition ka guard

        const loadLinks = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const res = await apiFetch({ path: `bls/v1/posts/${postId}/links` });
                if (ignore) return;                 // ① purana jawab? phenk do
                setLinks(Array.isArray(res.links) ? res.links : []);
            } catch (err) {
                if (ignore) return;
                setError(err.message);              // ② error alag, links array safe
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        loadLinks();

        // ① CLEANUP: postId badla ya popup band hua → "is fetch ka jawab ab mat lena"
        return () => {
            ignore = true;
        };
    }, [postId]);

    // ── ③ Esc se band ──
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        // CLEANUP: popup band → listener hatao, warna har khulne par ek naya judta jayega
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        // ④ Bahar (overlay) par click → band
        <div className="modal-overlay" onClick={onClose}>
            {/* Andar click overlay tak na pahunche, warna popup ke andar click se bhi band ho jata */}
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Links in post #{postId}</h2>
                    <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
                        &times;
                    </button>
                </div>

                <div className="modal-body">
                    {/* 3 haalat, ek waqt mein sirf ek dikhe */}
                    {isLoading && <p>Loading…</p>}

                    {!isLoading && error && <p className="bls-error">Could not load links: {error}</p>}

                    {!isLoading && !error && links.length === 0 && <p>This post has no links.</p>}

                    {!isLoading && !error && links.length > 0 && (
                        <table className="widefat striped">
                            <thead>
                                <tr>
                                    <th>URL</th>
                                    <th>Status</th>
                                    <th>Flag</th>
                                    <th>Last Checked</th>
                                </tr>
                            </thead>
                            <tbody>
                                {links.map((link) => (
                                    // URL ek post mein unique hai (DB ka UNIQUE key) → behtar key
                                    <tr key={link.url} className={`bls-flag-${link.flag}`}>
                                        <td>{link.url}</td>
                                        <td>{link.status_code}</td>
                                        <td>{link.flag}</td>
                                        <td>{link.last_checked ?? '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LinksModal;