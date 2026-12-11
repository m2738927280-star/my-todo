export async function splitTaskWithAI(goal){
    const response =await fetch('/api/split',{
        method:'POST',
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify({
            goal
        })
    });

    const data=await response.json();
    if(!response.ok){
        throw new Error(data.error?.message||'AI request failed');
    }

    let text=data.choices[0].message.content.trim();
    text=text.replace(/```json|```/g,'').trim();

    return JSON.parse(text);
}