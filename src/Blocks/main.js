import { createRoot, useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

const App = () => {
    const [data, setData] = useState([]);
    const [postStats, setPostStats] = useState({
        'totalPosts': 0,
        'totalLinks': 0,
        'brokenLinks': 0
    });
    const [scanMsg, setScanMsg] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [showModalTable, setShowModalTable] = useState(false);
    const [modalData, setModalData] = useState([]);

    const startPostScan = async () => {
        setIsScanning(true);
        try {
            const res = await apiFetch({ method: 'POST', path: 'bls/v1/scan' });
            setScanMsg(res);
        } catch (error) {
            setScanMsg(error);
            console.log(error);
        } finally {
            setIsScanning(false);
        }
    }

    function setStatsData(posts) {
        let totalPosts = posts.length;
        let totalLinks = 0, brokenLinks = 0;

        posts.map((data) => {
            totalLinks = totalLinks + Math.trunc(Number(data.total_links));
            brokenLinks = brokenLinks + Math.trunc(Number(data.broken_links));
        });

        setPostStats({
            'totalPosts': totalPosts,
            'totalLinks': totalLinks,
            'brokenLinks': brokenLinks
        });
    }

    // This is for fetch posts.
    useEffect(() => {
        async function get_posts() {
            try {
                const response = await apiFetch({ path: 'bls/v1/posts' });
                setData(response.posts);

                setStatsData(response.posts);

            } catch (error) {
                console.log(error);
            }
        }

        get_posts();
    }, []);

    // Setup Notice Type so user can see if the scan is Already, Started, or any error.
    let noticeType = '';
    if (scanMsg !== null) {
        if (scanMsg.code === 'started') {
            noticeType = 'notice-success';
        } else if (scanMsg.code === 'already') {
            noticeType = 'notice-warning';
        } else if (scanMsg.code === 'rest_no_route') {
            noticeType = 'notice-error';
        }
    }

    return (
        <>
            {scanMsg !== null && (
                <p className={`notice is-dismissible ${noticeType}`}> {scanMsg.message} </p>
            )}

            {/* TOP Stats Bar */}
            <TopStatsGrid postStats={postStats} />
            <hr></hr>

            {/* Scanned Posts Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0' }}>
                <h2>Scanned Posts</h2>

                <button type="button" className="button button-primary" onClick={() => startPostScan()} disabled={isScanning}>
                    Scan All Posts
                </button>
            </div>

            {/* Dashboard Link Table */}
            <DashboardLinkTable data={data} showModalTable={showModalTable} openModal={openModal} setOpenModal={setOpenModal} setShowModalTable={setShowModalTable} modalData={modalData} setModalData={setModalData} />

            {/* Modal */}
            {openModal && <PostLinksModal openModal={openModal} setOpenModal={setOpenModal} modalData={modalData} setModalData={setModalData} showModalTable={showModalTable} setShowModalTable={setShowModalTable} />}
        </>
    );
}

const TopStatsGrid = (props) => {
    return (
        <div style={{ display: 'flex', gap: '20px', margin: '20px 0' }}>
            <div className="card">
                <h2>{props.postStats.totalPosts}</h2>
                <p>Total Posts</p>
            </div>

            <div className="card">
                <h2>{props.postStats.totalLinks}</h2>
                <p>Total Links</p>
            </div>

            <div className="card">
                <h2>{props.postStats.brokenLinks}</h2>
                <p>Broken Links</p>
            </div>
        </div>
    )
}

const DashboardLinkTable = (props) => {
    const setupModal = async (id) => {
        props.setOpenModal(true);
        try {
            const res = await apiFetch({ path: `bls/v1/posts/${id}/links` });
            props.setModalData(res.links);
            props.setShowModalTable(true);
        } catch (error) {
            props.setModalData(error);
        }
    }

    return (
        <>
            <table className="wp-list-table widefat fixed striped" id="wp-list-table">
                <thead>
                    <tr>
                        <th>Post ID</th>
                        <th>Title</th>
                        <th>Total Links</th>
                        <th>Broken Links</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody className="bls_posts_table">
                    {
                        props.data.map((post) => (
                            <tr key={post.post_id}>
                                <td>{post.post_id}</td>
                                <td>{post.post_title}</td>
                                <td>{post.total_links}</td>
                                <td><span>{post.broken_links}</span></td>
                                <td><button onClick={() => setupModal(post.post_id)}>View Details</button></td>
                            </tr>
                        ))
                    }
                </tbody>
            </table>

            {/* Pagination */}
            {
                props.data.length >= 20 &&
                (
                    <div className="tablenav bottom">
                        <div className="tablenav-pages">
                            <span className="displaying-num">125 items</span>

                            <span className="pagination-links">
                                <a className="button disabled" href="#">«</a>
                                <a className="button disabled" href="#">‹</a>

                                <span className="paging-input">
                                    <span className="current-page" style={{ verticalAlign: 'middle' }}>1</span>
                                    of <span className="total-pages">25</span>
                                </span>

                                <a className="button" href="#">›</a>
                                <a className="button" href="#">»</a>
                            </span>
                        </div>
                    </div>
                )
            }
        </>
    )
}

const PostLinksModal = (props) => {
    const closeModal = () => {
        props.setOpenModal(false);
        props.setModalData([]);
    }

    return (
        <div className="modal-overlay">
            <div className="modal">
                <div className="modal-header">
                    <h2>Post Details</h2>
                    <button type="button" className="modal-close" onClick={() => closeModal()}>&times;</button>
                </div>

                <div className="modal-body">
                    <table>
                        <thead>
                            <tr>
                                <th>URL</th>
                                <th>Status Code</th>
                                <th>Flag</th>
                                <th>Last Checked</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                props.modalData.map((link, index) => (
                                    <tr key={index}>
                                        <td>{link.url}</td>
                                        <td>{link.status_code}</td>
                                        <td>{link.flag}</td>
                                        <td>{link.last_checked}</td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default App;
createRoot(document.getElementById('inner-wrapper')).render(
    <div id="main-content">
        <App />
    </div>
);