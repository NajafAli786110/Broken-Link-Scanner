import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { PostsTable, TopStatsGrid, LinksModal } from './components';

const App = () => {
    // ── STATE: sirf woh cheezein jo BADALTI hain aur kisi aur se nikal nahi sakti ──
    const [posts, setPosts] = useState([]);                     // table ki rows
    const [notice, setNotice] = useState(null);                 // scan ka jawab (null = kuch nahi)
    const [isScanning, setIsScanning] = useState(false);        // button disable switch
    const [selectedPostId, setSelectedPostId] = useState(null); // null = popup band

    // ── DERIVED: posts se nikalta hai, isliye state NAHI (note 244) ──
    // Edge case: API numbers ko string bhejti hai ("21"), isliye Number().
    const stats = {
        totalPosts: posts.length,
        totalLinks: posts.reduce((sum, p) => sum + Number(p.total_links), 0),
        brokenLinks: posts.reduce((sum, p) => sum + Number(p.broken_links), 0),
    };

    // ── Page khulte hi EK BAAR posts lao ──
    useEffect(() => {
        const loadPosts = async () => {
            try {
                const res = await apiFetch({ path: 'bls/v1/posts' });
                // Edge case: API ne posts na bheje to undefined state mein na jaye (note 260)
                setPosts(Array.isArray(res.posts) ? res.posts : []);
            } catch (error) {
                setNotice({ code: 'error', message: error.message });
            }
        };
        loadPosts();
    }, []); // [] = sirf pehli render par

    // ── Scan button ──
    const startScan = async () => {
        setIsScanning(true);                 // request se PEHLE: ON
        try {
            const res = await apiFetch({ method: 'POST', path: 'bls/v1/scan' });
            setNotice(res);                  // { code: 'started' | 'already', message }
        } catch (error) {
            // Edge case: 401, 500, network down — sab yahan. code khud 'error' set karo.
            setNotice({ code: 'error', message: error.message });
        } finally {
            setIsScanning(false);            // hamesha: OFF
        }
    };

    // ── Notice ka rang: code se, text se NAHI (note 253) ──
    let noticeClass = 'notice-error';        // default = error (jo pehchana nahi, woh galti hai)
    if (notice?.code === 'started') noticeClass = 'notice-success';
    if (notice?.code === 'already') noticeClass = 'notice-warning';

    return (
        <>
            {notice && (
                <div className={`notice ${noticeClass}`}>
                    <p>{notice.message}</p>
                </div>
            )}

            <TopStatsGrid postStats={stats} />
            <hr />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0' }}>
                <h2>Scanned Posts</h2>
                <button type="button" className="button button-primary" onClick={startScan} disabled={isScanning}>
                    {isScanning ? 'Scanning…' : 'Scan All Posts'}
                </button>
            </div>

            {/* Table sirf batata hai "yeh post chuni" — fetch nahi karta */}
            <PostsTable posts={posts} onView={setSelectedPostId} />

            {/* Popup sirf tab BANTA hai jab post chuni ho. Band = component mita, state khud saaf (note 267) */}
            {selectedPostId !== null && (
                <LinksModal
                    postId={selectedPostId}
                    onClose={() => setSelectedPostId(null)}
                />
            )}
        </>
    );
};

export default App;