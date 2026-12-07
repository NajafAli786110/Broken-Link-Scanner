const PostsTable = ({ posts, onView }) => {
    return (
        <>
            <table className="wp-list-table widefat fixed striped bls-posts-table">
                <thead>
                    <tr>
                        <th className="column-id">Post ID</th>
                        <th>Title</th>
                        <th className="column-count">Total Links</th>
                        <th className="column-count">Broken Links</th>
                        <th className="column-action">Action</th>
                    </tr>
                </thead>

                <tbody>
                    {posts.length === 0 && (
                        <tr className="bls-empty">
                            <td colSpan="5">No posts with links yet. Run a scan.</td>
                        </tr>
                    )}

                    {posts.map((post) => (
                        <tr key={post.post_id}>
                            <td>{post.post_id}</td>
                            <td>{post.post_title}</td>
                            <td>{post.total_links}</td>
                            <td className={Number(post.broken_links) > 0 ? 'bls-count--broken' : ''}>
                                {post.broken_links}
                            </td>
                            <td className="column-action">
                                <button
                                    type="button"
                                    className="button"
                                    onClick={() => onView(Number(post.post_id))}
                                >
                                    View Details
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
};

export default PostsTable;
