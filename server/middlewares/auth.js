import { clerkClient } from "@clerk/express";

// Middleware to check userId and hasPremiumPlan

export const auth = async (req, res, next)=>{
    try {
        const {userId, has} = await req.auth();
        const hasBasicPlan = await has({plan: 'basic'});

        const user = await clerkClient.users.getUser(userId);

        if(!hasBasicPlan && user.privateMetadata.free_usage){
            req.free_usage = user.privateMetadata.free_usage
        } else{
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: 0
                }
            })
            req.free_usage = 0;
        }

        req.plan = hasBasicPlan ? 'basic' : 'free';
        next()
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}