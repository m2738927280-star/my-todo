export default async function handler(req,res){
    //只接受前厅发来递单子请求
    if(req.method!=='POST'){
        return  res.status(405).json({error:{message:'只允许POST请求'}});
    }

    try{
        const {goal}=req.body;
        const apiKey=process.env.GROQ_API_KEY;

        if(!apiKey){
            return res.status(500).json({error:{message:'后台未配置GROQ_API_KEY'}});
        }

        const prompt=`你是一个任务规划助手。把用户的目标拆解成3-5个具体、可执行的待办步骤。
        要求：
        1、每条步骤清晰（15字以内）。
        2、必须严格只返回一个JSON字符串数组，不要包含任何其他文字、序号或代码块标记。示例格式：["第一部内容","第二部内容","第三部内容"]
        用户目标是: ${goal}`;

        const response =await fetch('https://api.groq.com/openai/v1/chat/completions',{
            method:'POST',
            headers:{
                'Content-Type':'application/json',
                'Authorization':`Bearer ${apiKey}`
            },
            body:JSON.stringify({
                model:'openai/gpt-oss-120b',
                messages:[{role:'user',content:prompt}]
            }) 
        });

        const data=await response.json();
        return res.status(response.status).json(data);
    }
    catch(error){
        return res.status(500).json({error:{message:error.message}});
    }}