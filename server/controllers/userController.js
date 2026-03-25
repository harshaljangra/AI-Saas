import sql from "../config/db.js";

const handleUserControllerError = (label, res, error) => {
    console.error(`[${label}]`, error.message, error.stack);
    res.status(500).json({ success: false, message: error.message });
};

export const getUserCreations=async(req,res)=>{
    try {
        const {userId} =req.auth();
    const creations=await sql `SELECT * FROM creations WHERE user_id=${userId} ORDER BY created_at DESC`
    res.json({success:true,creations})
    }
    catch (error) {
        handleUserControllerError('getUserCreations', res, error)
      }

}
export const getPublishedCreations=async(req,res)=>{
    try {
       
    const creations=await sql `SELECT * FROM creations WHERE publish=true ORDER BY created_at DESC`
    res.json({success:true,creations})
    }
    catch (error) {
        handleUserControllerError('getPublishedCreations', res, error)
      }

}
export const toggleLikeCreation = async (req, res)=>{
    try {

        const {userId} = req.auth()
        const {id} = req.body

        const [creation] = await sql`SELECT * FROM creations WHERE id = ${id}`

        if(!creation){
            return res.json({ success: false, message: "Creation not found" })
        }

        const currentLikes = creation.likes;
        const userIdStr = userId.toString();
        let updatedLikes;
        let message;

        if(currentLikes.includes(userIdStr)){
            updatedLikes = currentLikes.filter((user)=>user !== userIdStr);
            message = 'Creation Unliked'
        }else{
            updatedLikes = [...currentLikes, userIdStr]
            message = 'Creation Liked'
        }

        const formattedArray = `{${updatedLikes.join(',')}}`

       await sql`UPDATE creations SET likes = ${formattedArray}::text[] WHERE id = ${id}`;

        res.json({ success: true, message });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}