import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

const LinksModal = ({ postId, onClose }) => {
    const [links, setLinks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let ignore = false;

        const loadLinks = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const res = await apiFetch({ path: `bls/v1/posts/${postId}/links` });
                if (ignore) return;
                setLinks(Array.isArray(res.links) ? res.links : []);
            } catch (err) {
                if (ignore) return;
                setError(err.message);
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        loadLinks();

        return () => {
            ignore = true;
        };
    }, [postId]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className="bls-modal-overlay" onClick={onClose}>
            <div className="bls-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <div className="bls-modal__header">
                    <h2>Links in post #{postId}</h2>
                    <button type="button" className="bls-modal__close" onClick={onClose} aria-label="Close">
                        &times;
                    </button>
                </div>

                <div className="bls-modal__body">
                    {isLoading && <p>Loading…</p>}

                    {!isLoading && error && <p className="bls-error">Could not load links: {error}</p>}

                    {!isLoading && !error && links.length === 0 && <p>This post has no links.</p>}

                    {!isLoading && !error && links.length > 0 && (
                        <table className="widefat striped">
                            <thead>
                                <tr>
                                    <th className="column-url">URL</th>
                                    <th className="column-status">Status</th>
                                    <th className="column-flag">Flag</th>
                                    <th className="column-date">Last Checked</th>
                                </tr>
                            </thead>
                            <tbody>
                                {links.map((link) => (
                                    <tr key={link.url} className={`bls-flag-${link.flag}`}>
                                        <td className="column-url">{link.url}</td>
                                        <td>{link.status_code}</td>
                                        <td>
                                            <span className={`bls-flag bls-flag--${link.flag}`}>{link.flag}</span>
                                        </td>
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
