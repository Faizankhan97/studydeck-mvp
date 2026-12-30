import Planner from './Planner'
﻿import './globals.css'
export const metadata={title:'Studydeck | Study planner',description:'Organize coursework and plan study sessions with your AI tutor.'}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body><Planner/>{children}</body></html>}
