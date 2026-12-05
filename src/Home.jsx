import { useState, useEffect } from 'react';
import Add from './Add';
import TodoItems from './TodoItems';
import Auth from './Auth';
import { supabase } from './supabase';

const TodoList = () => {
  const [session,setSession]=useState(null);
  const [items, setItems] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState('all');
  const [deletedItem,setDeletedItem]=useState(null);

  useEffect(()=>{
    if(!deletedItem)return;
    const timer=setTimeout(()=>setDeletedItem(null),5000);
    return ()=>clearTimeout(timer);
  },[deletedItem]);

  useEffect(()=>{
    supabase.auth.getSession().then(({data:{session}})=>{setSession(session);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{setSession(session);});
    return ()=>subscription.unsubscribe();
  },[]);

  // 1. 网页刚打开时，去云端把所有待办拉回来
  useEffect(() => {
    if(!session){
      setItems([]);
      return;
    }
    const fetchTodos = async () => {
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('id', { ascending: true });

      if (!error && data) {
        // 把云端的 text/completed 转成你原本用的 thing/done
        setItems(data.map(row => ({
          id:row.id,
          thing:row.text,
          done:row.completed,
          important:row.important,
          dueDate:row.due_date
        })));
      }
    };
    fetchTodos();

    const channel =supabase
    .channel('todos-changes')
    .on(
      'postgres_changes',
      {event:'*',schema:'public',table :'todos'},
      ()=>{
        fetchTodos();
      }
    )
    .subscribe();

    return ()=>{
      supabase.removeChannel(channel);
    };

  }, [session]);

  // 2. 更新浏览器标签页的未完成数量
  useEffect(() => {
    const undoCount = items.filter(t => t.done === false).length;
    document.title = `${undoCount} thing(s) undo.`;
  }, [items]);

  if(!session){
    return <Auth/>;
  }

  // 3. 添加一条待办到云端
  const handleAdd = async (thing,dueDate) => {
    const { data, error } = await supabase
      .from('todos')
      .insert([{ 
        text: thing, 
        completed: false,
        important:false,
        due_date:dueDate||null
      }])
      .select();

    if (!error && data) {
      const newRow = data[0];
      setItems([...items, { 
        id: newRow.id,
        thing: newRow.text, 
        done: newRow.completed,
        important:newRow.important,
        dueDate:newRow.due_date 
      }]);
    }
  };

  // 4. 切换完成/未完成状态
  const handleToggle = async (item) => {
    const newDone = !item.done;
    const { error } = await supabase
      .from('todos')
      .update({ completed: newDone })
      .eq('id', item.id);

    if (!error) {
      setItems(items.map(t => (t.id === item.id ? { ...t, done: newDone } : t)));
    }
  };

  const handleImportant=async(item)=>{
    const newImportant=!item.important;
    const {error}=await supabase
    .from('todos')
    .update({important:newImportant})
    .eq('id',item.id);  
    if(!error){
    setItems(items.map(t=>(t.id===item.id?{...t,important:newImportant}:t)));
   }
  };

  // 5. 删除单条待办
  const handleDelete = async (id) => {
    const target =items.find(t=>t.id===id);
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (!error) {
      setItems(items.filter(t => t.id !== id));
      setDeletedItem(target);
    }
  };

  //撤销delete
  const handleUndoDelete=async()=>{
    if(!deletedItem)return;
    const {data,error}=await supabase
    .from('todos')
    .insert([{
      text:deletedItem.thing,
      completed:deletedItem.done,
      important:deletedItem.important,
      due_date:deletedItem.dueDate||null
    }])
    .select();

    if(!error&&data){
      const newRow=data[0];
      setItems([...items,{
        id:newRow.id,
        thing:newRow.text,
        done:newRow.completed,
        important:newRow.important,
        dueDate:newRow.due_date
      }]);
      setDeletedItem(null);
    }
  };

  // 6. 修改待办文字
  const handleEdit = async (id, text) => {
    const { error } = await supabase
      .from('todos')
      .update({ text })
      .eq('id', id);

    if (!error) {
      setItems(items.map(t => (t.id === id ? { ...t, thing: text } : t)));
    }
  };

  // 7. 清空所有已完成
  const handleClearFinished = async () => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('completed', true);

    if (!error) {
      setItems(items.filter(t => t.done === false));
    }
  };

  // 8. 全部标为完成 / 全部重做
  const handleToggleAll = async (targetDone) => {
    const { error } = await supabase
      .from('todos')
      .update({ completed: targetDone })
      .neq('id', 0);

    if (!error) {
      setItems(items.map(t => ({ ...t, done: targetDone })));
    }
  };

  let showItems;
  if (filter === 'all') {
    showItems = items.filter(t => t.thing.includes(keyword));
  } else if (filter === 'undo') {
    showItems = items.filter(t => t.thing.includes(keyword) && t.done === false);
  } else if (filter === 'done') {
    showItems = items.filter(t => t.thing.includes(keyword) && t.done === true);
  }
  showItems.sort((a,b)=>Number(b.important)-Number(a.important));
  const totalCount=items.length;
  const doneCount=items.filter(t=>t.done).length;
  const progress=totalCount===0?0:Math.round((doneCount/totalCount)*100);

  return (
    <div className='min-h-screen bg-gray-100 p-4 max-w-md mx-auto'>
      <div className='flex justify-between items-center mb-3 text-sm text-gray-600'>
        <span>{session.user.email.replace('@todo.com','')}</span>
        <button onClick={()=>supabase.auth.signOut()} className='text-red-500 hover:underline'>退出登录</button>
      </div>

      <div className='bg-white p-3 rounded-xl shadow-sm mb-3'>
        <div className='flex justify-between text-xs text-gray-500 mb-1.5'>
          <span>完成进度：{doneCount}/{totalCount}</span>
          <span className='font-medium text-green-600'>{progress}%</span>
        </div>
        
        <div className='w-full bg-gray-200 rounded-full h-2 overflow-hidden'>
          <div className='bg-green-500 h-2 rounded-full transition-all duration-300' style={{width:`${progress}%`}} /> 
        </div>
      </div>

      <input
        className='w-full bg-white border border-gray-300 rounded-lg px-3 py-2 mb-3 outline-none focus:border-blue-500'
        value={keyword}
        onChange={e => setKeyword(e.target.value)}
        placeholder="search thing..."
      />

      <div className='flex gap-2 mb-3'>
        <button
          className='flex-1 bg-white border border-gray-300 py-1.5 rounded-lg text-sm'
          onClick={() => setFilter('all')}
          style={{ backgroundColor: filter === 'all' ? 'lightblue' : '' }}
        >
          all
        </button>
        <button
          className='flex-1 bg-white border border-gray-300 py-1.5 rounded-lg text-sm'
          onClick={() => setFilter('undo')}
          style={{ backgroundColor: filter === 'undo' ? 'lightblue' : '' }}
        >
          undo
        </button>
        <button
          className='flex-1 bg-white border border-gray-300 py-1.5 rounded-lg text-sm'
          onClick={() => setFilter('done')}
          style={{ backgroundColor: filter === 'done' ? 'lightblue' : '' }}
        >
          done
        </button>
      </div>

      <Add onAdd={handleAdd} />

      <ul>
        {showItems.map(item => (
          <TodoItems
            key={item.id}
            item={item}
            onToggle={() => handleToggle(item)}
            onDelete={() => handleDelete(item.id)}
            onEdit={text => handleEdit(item.id, text)}
            onImportant={()=>handleImportant(item)}
          />
        ))}
      </ul>

      <div className='flex gap-2 mt-4'>
        <button onClick={handleClearFinished} disabled={doneCount===0} className='flex-1 py-2 rounded-lg text-xs font-medium bg-red-50 text-red-500 border border-red-200 disabled:opacity-40'>
          clear finished items
        </button>

        {totalCount===0?(
          <button
          disabled
          className='flex-1 py-2 rounded-lg text-xs font-medium bg-gray-200 text-gray-400'
          >
            no todo
          </button>
        ):items.every(t=>t.done===true)?(
          <button
            onClick={()=>handleToggleAll(false)}
            className='flex-1 py-2 rounded-lg text-xs font-medium bg-gray-200 text-gray-700'         
          >
             mark all as undo
          </button>
        ):(
          <button 
          onClick={()=>handleToggleAll(true)} 
          className='flex-1 py-2 rounded-lg text-xs font-medium bg-green-500 text-white'>
            mark all as done
          </button>
          )
        }
      </div>
      {deletedItem&&(
        <div className='fixed bottom-5 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-4 text-sm z-567'>
          <span>deleted:{deletedItem.thing}</span>
          <button 
          onClick={handleUndoDelete} 
          className='text-yellow-400 font-medium hover:underline shrink-0'>
            undo
          </button>
        </div>
      )}

    </div>
  );
};

export default TodoList;