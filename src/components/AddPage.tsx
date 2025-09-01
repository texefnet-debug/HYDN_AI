import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

interface Page {
  name: string;
  path: string;
}

const AddPage: React.FC<{ onAdd: (page: Page) => void }> = ({ onAdd }) => {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const handleAdd = () => {
    if (!name.trim()) return;
    const path = "/" + name.toLowerCase().replace(/\s+/g, "-");
    onAdd({ name, path });
    navigate(path);
    setName("");
  };

  return (
    <div className="mt-4 flex gap-2">
      <input
        type="text"
        placeholder="New Page Name"
        className="px-2 py-1 text-black rounded"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button
        onClick={handleAdd}
        className="px-3 py-1 bg-purple-600 rounded hover:bg-purple-700 text-white"
      >
        ➕ Add Page
      </button>
    </div>
  );
};

export default AddPage;
