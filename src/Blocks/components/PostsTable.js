// Table ka kaam: rows dikhana + "yeh post chuni" upar batana.
// Na state, na fetch. Isko "presentational" (sirf dikhane wala) component kehte hain.
const PostsTable = ({ posts, onView }) => {   // props ko seedha khol liya (destructuring)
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
                    {/* Edge case: 0 posts → khaali table ki jagah ek saaf message */}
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
                                {/* type="button": form ke andar kabhi submit na kar de */}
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

            {/* Pagination: aglay task mein. Abhi jaisa tha waisa rehne do. */}
        </>
    );
};

export default PostsTable;