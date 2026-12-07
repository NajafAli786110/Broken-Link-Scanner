const TopStatsGrid = (props) => {
    return (
        <div className="bls-stats">
            <div className="bls-stat">
                <p className="bls-stat__value">{props.postStats.totalPosts}</p>
                <p className="bls-stat__label">Total Posts</p>
            </div>

            <div className="bls-stat">
                <p className="bls-stat__value">{props.postStats.totalLinks}</p>
                <p className="bls-stat__label">Total Links on this page</p>
            </div>

            <div className="bls-stat bls-stat--broken">
                <p className="bls-stat__value">{props.postStats.brokenLinks}</p>
                <p className="bls-stat__label">Broken Links on this page</p>
            </div>
        </div>
    )
}

export default TopStatsGrid;
