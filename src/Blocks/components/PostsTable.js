const PostsTable = ({ posts, onView }) => {
    return (
        <>
            <table className="wp-list-table widefat fixed striped">
                <thead>
                    <tr>
                        <th>Post ID</th>
                        <th>Title</th>
                        <th>Total Links</th>
                        <th>Broken Links</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {posts.length === 0 && (
                        <tr>
                            <td colSpan="5">No posts with links yet. Run a scan.</td>
                        </tr>
                    )}

                    {posts.map((post) => (
                        <tr key={post.post_id}>
                            <td>{post.post_id}</td>
                            <td>{post.post_title}</td>
                            <td>{post.total_links}</td>
                            <td>{post.broken_links}</td>
                            <td>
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
