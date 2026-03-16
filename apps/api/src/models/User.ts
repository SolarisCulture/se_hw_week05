import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';
import bcrypt from 'bcryptjs';
import { PlatformUser } from "@enterprise-commerce/core/platform/types"
import openDb from '../db/db';

export const createUser = async (user: Omit<PlatformUser, 'id'>): Promise<PlatformUser> => {
  // open connection, hash password, insert into db, return user with id
  const db = await openDb();
  const hashedPassword = await bcrypt.hash(user.password, 10); // Hash the password with a salt round of 10

  const result = await db.run(
    'INSERT INTO users (email, password) VALUES (?, ?)',
    [user.email, hashedPassword]
  );

  await db.close();

  return {
    ...user,
    id: result.lastID.toString() // Convert the last inserted ID to a string
    
  }
} // Implement the createUser function

/*
id INTEGER PRIMARY KEY AUTOINCREMENT,
      acceptsMarketing BOOLEAN,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      displayName TEXT,
      email TEXT NOT NULL UNIQUE,
      firstName TEXT,
      lastName TEXT,
      phone TEXT,
      tags TEXT,
      password TEXT NOT NULL
*/ 

export const findUserById = async (id: string): Promise<PlatformUser | null> => {
  const db = await openDb();
  const user = await db.get<PlatformUser>('SELECT * FROM users WHERE id = ?', id);
  await db.close();
  return user || null;
};

/**
 * Compares a plain text password with a hashed password.
 *
 * This function uses bcrypt to asynchronously compare a plain text password with a hashed password 
 * to determine if they match.
 *
 * @param {string} password - The plain text password to be compared. (input from user when trying to login)
 * @param {string} hashedPassword - The hashed password to compare against. (encrypted password stored in database)
 * @returns {Promise<boolean>} - A promise that resolves to `true` if the passwords match, 
 *                               and `false` otherwise.
 */
export const comparePasswords = async (password: string, hashedPassword: string): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword); 
};
