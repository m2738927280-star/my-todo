const API_KEY=import.meta.env.VITE_GROQ_API_KEY;
export async function splitTaskWithAI(goal) {
    const url=`https://api.groq.com/openai/v1/chat/completions`;

    const prompt=`你是一个任务规划助手。请把用户的目标拆解成3到5个具体、可立即执行的待办步骤。
    要求：
    1、每条步骤简短清晰(15字以内)。
    2、必须严格只返回一个JSON字符串数组，不要包含任何其他文字、序号或代码块标记。示例格式：["第一部内容","第二部内容","第三部内容"] 
    用户的目标是：${goal}`;

    const response=await fetch(url,{
        method:'POST',
        headers:{
            'Content-Type':'application/json',
            'Authorization':`Bearer ${API_KEY}`
        },
        body:JSON.stringify({
            model:'openai/gpt-oss-120b',
            messages:[{role:'user',content:prompt}]
        })
    });

    const data=await response.json();
    if(!response.ok){
        throw new Error(data.error?.message||'AI请求失败');
    }

    let text=data.choices[0].message.content.trim();
    text=text.replace(/```json|```/g,'').trim();

    return JSON.parse(text);
}