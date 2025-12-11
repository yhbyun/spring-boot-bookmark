import { useState, useEffect } from 'react';
import apiClient from '../api/axios';

function BookmarkList({ token, onLogout }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [newBookmark, setNewBookmark] = useState({ title: '', url: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', url: '', description: '' });

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const response = await apiClient.get('/bookmarks', {
        headers: { Authorization: `Basic ${token}` }
      });
      setBookmarks(response.data);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/bookmarks', newBookmark, {
        headers: { Authorization: `Basic ${token}` }
      });
      setNewBookmark({ title: '', url: '', description: '' });
      fetchBookmarks();
    } catch (error) {
      console.error('Error adding bookmark:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await apiClient.delete(`/bookmarks/${id}`, {
        headers: { Authorization: `Basic ${token}` }
      });
      fetchBookmarks();
    } catch (error) {
      console.error('Error deleting bookmark:', error);
    }
  };

  const startEdit = (bookmark) => {
    setEditingId(bookmark.id);
    setEditForm({ title: bookmark.title, url: bookmark.url, description: bookmark.description });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ title: '', url: '', description: '' });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await apiClient.put(`/bookmarks/${editingId}`, editForm, {
        headers: { Authorization: `Basic ${token}` }
      });
      setEditingId(null);
      fetchBookmarks();
    } catch (error) {
      console.error('Error updating bookmark:', error);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>My Bookmarks</h2>
        <button onClick={onLogout}>Logout</button>
      </div>

      {/* Add Form */}
      <div style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '10px' }}>
        <h3>Add New Bookmark</h3>
        <form onSubmit={handleAdd}>
          <input
            placeholder="Title"
            value={newBookmark.title}
            onChange={(e) => setNewBookmark({ ...newBookmark, title: e.target.value })}
            required
            style={{ marginRight: '10px' }}
          />
          <input
            placeholder="URL"
            value={newBookmark.url}
            onChange={(e) => setNewBookmark({ ...newBookmark, url: e.target.value })}
            required
            style={{ marginRight: '10px' }}
          />
          <input
            placeholder="Description"
            value={newBookmark.description}
            onChange={(e) => setNewBookmark({ ...newBookmark, description: e.target.value })}
            style={{ marginRight: '10px' }}
          />
          <button type="submit">Add</button>
        </form>
      </div>

      {/* List */}
      <ul>
        {bookmarks.map((bookmark) => (
          <li key={bookmark.id} style={{ marginBottom: '10px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
            {editingId === bookmark.id ? (
              <form onSubmit={handleUpdate}>
                <input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  style={{ marginRight: '5px' }}
                />
                <input
                  value={editForm.url}
                  onChange={(e) => setEditForm({ ...editForm, url: e.target.value })}
                  style={{ marginRight: '5px' }}
                />
                <input
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  style={{ marginRight: '5px' }}
                />
                <button type="submit">Save</button>
                <button type="button" onClick={cancelEdit}>Cancel</button>
              </form>
            ) : (
              <div>
                <strong><a href={bookmark.url} target="_blank" rel="noopener noreferrer">{bookmark.title}</a></strong>
                <p>{bookmark.description}</p>
                <button onClick={() => startEdit(bookmark)} style={{ marginRight: '5px' }}>Edit</button>
                <button onClick={() => handleDelete(bookmark.id)}>Delete</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default BookmarkList;
