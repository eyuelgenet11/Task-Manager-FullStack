import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { Task } from '../features/tasks/taskTypes';
import { toggleTaskAsync, deleteTaskAsync, updateTask } from '../features/tasks/taskThunk';
import { CheckCircle, Circle, Trash2, Edit2, Save, X } from 'lucide-react';

export default function TaskItem({ task }: { task: Task }) {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description ?? '');

  const canEdit = user?.role === 'admin' || task.user_id === user?.id;
  const isDone = task.status === 'completed';

  function handleToggle() {
    dispatch(toggleTaskAsync(task));
  }

  function handleDelete() {
    if (window.confirm('Delete this task?')) {
      dispatch(deleteTaskAsync(task.id));
    }
  }

  function handleSave() {
    if (editTitle.trim().length < 3) return;
    dispatch(updateTask({ id: task.id, title: editTitle.trim(), description: editDesc.trim() || undefined }));
    setEditing(false);
  }

  return (
    <div className={`bg-white border rounded-xl p-4 transition-all duration-200 ${isDone ? 'border-gray-100 opacity-60' : 'border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100'}`}>
      <div className="flex items-start gap-3">
        <button onClick={handleToggle} className={`mt-0.5 shrink-0 transition-colors ${isDone ? 'text-green-500' : 'text-gray-300 hover:text-indigo-400'}`}>
          {isDone ? <CheckCircle className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
        </button>

        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="space-y-2">
              <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="input font-semibold" autoFocus />
              <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={2} className="input resize-none text-sm" />
              <div className="flex gap-2">
                <button onClick={handleSave} className="btn btn-primary py-1 px-3 text-sm flex items-center gap-1"><Save className="w-4 h-4" /> Save</button>
                <button onClick={() => setEditing(false)} className="btn btn-secondary py-1 px-3 text-sm flex items-center gap-1"><X className="w-4 h-4" /> Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <p className={`font-semibold text-base truncate ${isDone ? 'line-through text-gray-400' : 'text-gray-900'}`}>{task.title}</p>
              {task.description && <p className={`text-sm mt-0.5 ${isDone ? 'line-through text-gray-400' : 'text-gray-500'}`}>{task.description}</p>}
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isDone ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
                  {isDone ? 'Completed' : 'Pending'}
                </span>
                {canEdit && (
                  <div className="flex items-center gap-1">
                    <button onClick={() => setEditing(true)} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={handleDelete} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
