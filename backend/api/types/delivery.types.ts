import mongoose from "mongoose"
import { IUser } from "../models/user.model"
import { IOrder } from "./order.types"

export interface IFlat{
    title:string
    description:string
    flatRate:number
    isActive:boolean
    type:"flat"
}

export interface IDistance{
    perKm:number
    fee:number
    type:"distance"
}

export interface IMinimumThreshold{
    below:number
    charge:number
    isActive:boolean
}

export interface IFreeDeliveryThreshold{
    above:number
    charge:number
    isActive:boolean
}

export interface IDeliveryConfig{
    deliveryFee:{
        flat?:IFlat
        distance?:IDistance
    }[],
    minimumThreshold:IMinimumThreshold[],
    freeDeliveryThreshold:IFreeDeliveryThreshold[]
}


export interface IDelivery{
    config:IDeliveryConfig,
    drivers:{
        user:mongoose.Types.ObjectId|IUser,
        orders:{
            order:mongoose.Types.ObjectId|IOrder,
            status:string
        }[],
        status:"pending"|"approved"|"rejected",
        cashCollected:number,
        cashHandover:number,
        pendingCash:number
    }[]
}