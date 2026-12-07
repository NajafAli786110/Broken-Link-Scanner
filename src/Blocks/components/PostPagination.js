const PostPagination = ({ postCount, currPage, changeCurrPage, isLoading }) => {

    const onPageChange = (page) => {
        changeCurrPage(page);
    }

    return (
        <div className="tablenav bottom bls-pagination">
            <div className="tablenav-pages">
                <span className="displaying-num">{postCount.noOfPosts} items</span>

                <span className="pagination-links">

                    {/* First Page */}
                    <button type="button" className="button" disabled={currPage <= 1 || isLoading} onClick={() => onPageChange(1)}>
                        <span aria-hidden="true">«</span>
                        <span className="screen-reader-text">First page</span>
                    </button>

                    {/* Current page - 1 */}
                    <button type="button" className="button" disabled={currPage <= 1 || isLoading} onClick={() => onPageChange(currPage - 1)}>
                        <span aria-hidden="true">‹</span>
                        <span className="screen-reader-text">Previous page</span>
                    </button>

                    {/* Counter */}
                    <span className="paging-input">
                        <span className="tablenav-paging-text">
                            {currPage} of <span className="total-pages">{postCount.totalPages}</span>
                        </span>
                    </span>

                    {/* Current Page + 1 */}
                    <button type="button" className="button" disabled={currPage >= postCount.totalPages || isLoading} onClick={() => onPageChange(currPage + 1)}>
                        <span aria-hidden="true">›</span>
                        <span className="screen-reader-text">Next page</span>
                    </button>

                    {/* Last Page */}
                    <button type="button" className="button" disabled={currPage >= postCount.totalPages || isLoading} onClick={() => onPageChange(postCount.totalPages)}>
                        <span aria-hidden="true">»</span>
                        <span className="screen-reader-text">Last page</span>
                    </button>
                </span>
            </div>
        </div>
    )
}

export default PostPagination;