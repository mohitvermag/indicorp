export default function ToolList({ tools, showIssueButton, onIssue }) {
  return (
    <table className="tool-table">
      <thead>
        <tr>
          <th>Image</th>
          <th>Tool Title</th>
          <th>Category</th>
          <th>Inventory No.</th>
          <th>Available Qty</th>
          {showIssueButton && <th>Action</th>}
        </tr>
      </thead>
      <tbody>
        {tools.map((tool) => (
          <tr key={tool._id}>
            <td>
              {tool.image ? (
                <img
                  src={`http://localhost:5000${tool.image}`}
                  alt={tool.name}
                  style={{ width: 50, height: 50, objectFit: 'cover' }}
                />
              ) : (
                'No image'
              )}
            </td>
            <td>{tool.name}</td>
            <td>{tool.category}</td>
            <td>{tool.inventoryNumber}</td>
            <td>{tool.availableQuantity}</td>
            {showIssueButton && (
              <td>
                <button disabled={tool.availableQuantity < 1} onClick={() => onIssue(tool)}>
                  Issue
                </button>
              </td>
            )}
          </tr>
        ))}
        {tools.length === 0 && (
          <tr>
            <td colSpan={showIssueButton ? 6 : 5}>No tools in inventory</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
