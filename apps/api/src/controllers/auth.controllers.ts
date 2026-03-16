import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { PlatformUser } from "@enterprise-commerce/core/platform/types"
import { createUser } from "../models/User"

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const JWT_SECRET = process.env.JWT_SECRET;


    // Validation 
    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' });
      return;
    }
    if (!JWT_SECRET) {
      res.status(500).json({ message: 'JWT secret is not configured.' });
      return;
    }
    const newUser: Omit<PlatformUser, 'id'> = {
      email,
      password
    };

    const createdUser = await createUser(newUser);
    const token = jwt.sign({ userId: createdUser.id }, JWT_SECRET, { expiresIn: '1h' });
    res.status(201).json({ user: createdUser, accessToken: token });


};