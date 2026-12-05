import { useState } from 'react';

const Add = props => {
  const [thing, setThing] = useState('');
  const [dueDate,setDueDate]=useState('');
  const [file,setFile]=useState(null);
  const [fileKey,setFileKey]=useState(0);
  
  const submit=()=>{
    if(thing.trim()!==''){
      props.onAdd(thing.trim(),dueDate,file);
      setThing('');
      setDueDate('');
      setFile(null);setFileKey(k=>k+1);
    }
  };

  return (
    <div className='mb-5'>
    <div className='flex gap-2 mb-5' >
      <input 
        className='flex-1 bg-white border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:border-blue-500'
        value={thing}
        onChange={e => setThing(e.target.value)}
        placeholder='输入待办事项...'
        onKeyDown={e => {
          if (e.key === 'Enter') {
            submit();
          }
        }}
      />
      <button
        className='bg-blue-500 text-white px-4 py-1.5 rounded-lg shrink-0 active:bg-blue-600'
        onClick={submit}
      >
        上架
      </button>
    </div> 
    <div className='flex items-center gap-2 text-xs text-gray-500'>
        <span>到期日（可选）：</span>
        <input 
          type='date' 
          className='bg-white border border-gray-300 rounded-md px-2 py-1 text-gray-700 outline-none focus:border-blue-500' 
          value={dueDate} 
          onChange={e=>setDueDate(e.target.value)}/>
    </div>
    <div className='flex items-center gap-2 text-xs text-gray-500 mt-2'>
        <span>配图：</span>
        <input 
          key={fileKey} 
          type='file' 
          accept='image/*' 
          className='text-xs text-gray-600' 
          onChange={e=>setFile(e.target.files[0]||null)}
        />
    </div>
   </div> 
  );
};

export default Add;
