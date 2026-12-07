import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { PostsTable, TopStatsGrid, LinksModal, PostPagination } from './components';

const App = () => {
    const [posts, setPosts] = useState([]);
    const [postCount, setPostCount] = useState({
        totalPages: 0,
        noOfPosts: 0,
    });
    const [notice, setNotice] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState(null);
    const [currPage, setCurrPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);

    const stats = {
        totalPosts: postCount.noOfPosts,
        totalLinks: posts.reduce((sum, p) => sum + Number(p.total_links), 0),
        brokenLinks: posts.reduce((sum, p) => sum + Number(p.broken_links), 0),
    };

    useEffect(() => {
        let ignore = false;
        setIsLoading(true);
        const loadPosts = async () => {
            try {
                const res = await apiFetch({ path: `bls/v1/posts?page=${currPage}` });
                if (ignore) return;
                setPosts(Array.isArray(res.posts) ? res.posts : []);
                setPostCount({ 'totalPages': res?.total_pages, 'noOfPosts': res?.no_of_posts });
            } catch (error) {
                if (ignore) return;
                setNotice({ code: 'error', message: error.message });
            } finally {
                if( !ignore ) setIsLoading(false);
            }
        };
        loadPosts();

        return () => {
            ignore = true;
        }
    }, [currPage]);

    const startScan = async () => {
        setIsScanning(true);
        try {
            const res = await apiFetch({ method: 'POST', path: 'bls/v1/scan' });
            setNotice(res);
        } catch (error) {
            setNotice({ code: 'error', message: error.message });
        } finally {
            setIsScanning(false);
        }
    };

    let noticeClass = 'notice-error';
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

            <PostsTable posts={posts} onView={setSelectedPostId} />

            {
                postCount.totalPages > 1 && <PostPagination postCount={postCount} currPage={currPage} changeCurrPage={setCurrPage} isLoading={isLoading} />
            }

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
