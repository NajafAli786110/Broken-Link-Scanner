const TopStatsGrid = (props) => {
    return (
        <div style={{ display: 'flex', gap: '20px', margin: '20px 0' }}>
            <div className="card">
                <h2>{props.postStats.totalPosts}</h2>
                <p>Total Posts</p>
            </div>

            <div className="card">
                <h2>{props.postStats.totalLinks}</h2>
                <p>Total Links on this page</p>
            </div>

            <div className="card">
                <h2>{props.postStats.brokenLinks}</h2>
                <p>Broken Links on this page</p>
            </div>
        </div>
    )
}

export default TopStatsGrid;
