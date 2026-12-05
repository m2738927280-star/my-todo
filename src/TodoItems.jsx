import { useState } from 'react';

const TodoItems = props => {
  const [canEdit, setCanEdit] = useState(false);
  const [text, setText] = useState(props.item.thing);
  const today=new Date().toLocaleDateString('en-CA');
  const isOverdue=!props.item.done&&props.item.dueDate&&props.item.dueDate<today;

  return (
     <li 
      draggable={!canEdit} 
      onDragStart={props.onDragStart} 
      onDragOver={e=>e.preventDefault()} 
      onDrop={props.onDrop} 
      className={`p-3 rounded-xl shadow-sm mb-3 list-none cursor-grab        active:cursor-grabbing ${props.item.important?'bg-yellow-50 border border-yellow-300':'bg-white'}`}
     >

      <div className='flex items-center justify-between gap-2 mb-2'>
        <div className='flex items-center gap-2 flex-1'>
          <span className='text-xs font-medium text-gray-600 shrink-0 w-4'>
            {props.index}
          </span>
          <button className='text-lg leading-none shrink-0' onClick={props.onImportant}>
            {props.item.important?'⭐' : '☆'}
          </button>
          {canEdit?(
            <input className='flex-1 border border-blue-400 rounded px-2 py-1 text-sm outline-none' value={text} onChange={e=>setText(e.target.value)}/>):(
              <span className={`text-sm ${props.item.done?'line-through text-gray-400':'text-gray-800'}`}>
                {props.item.thing}
              </span>
          )}
        </div>
        <span className='bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full shrink-0'>{props.item.done?'done':'undo'}</span>
      </div>
      {props.item.dueDate&&(
        <div className={`text-xs mb-2 ml-6 ${isOverdue?'text-red-500 font-medium':'text-gray-400'}`}>
          📅{props.item.dueDate}{isOverdue?'已过期':''}
        </div>
      )}

      {props.item.imageUrl&&(
        <div className='mb-2 ml-6'>
          <img 
            src={props.item.imageUrl} 
            alt='配图' 
            onClick={()=>window.open(props.item.imageUrl,'_blank')} className='max-h-40 rounded-lg border-gray-200 cursor-pointer object-cover'
          />
        </div>
      )}

      <div className='flex gap-2 justify-end text-xs'>
        <button 
          className='bg-orange-50 text-orange-600 px-2.5 py-1 rounded-md' onClick={props.onFocus}
        >
          🍅 专注
        </button>

      <button 
        className='bg-green-50 text-green-600 px-2.5 py-1 rounded-md' 
        onClick={props.onToggle}>{props.item.done ? 'mark as undo' : 'mark as done'}
      </button>

      <button 
      className='bg-red-50 text-red-500 px-2.5 py-1 rounded-md' 
      onClick={props.onDelete}>
        delete
      </button>

      {canEdit ? (
        <button 
          className='bg-blue-500 text-white px-2.5 py-1 rounded-md' 
          onClick={() => {props.onEdit(text);setCanEdit(false);
        }}>
        保存
        </button>) : (
          <button 
            className='bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md ' onClick={() => setCanEdit(true)}>编辑</button>)}
          </div>

    </li>
  );
};

export default TodoItems;