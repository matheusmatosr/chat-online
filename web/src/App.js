import { useMemo, useState } from 'react'
import { ThemeProvider, CssBaseline, Box, Drawer, useMediaQuery } from '@mui/material'
import './App.css'
import theme, { glass } from './theme'
import { useChat } from './hooks/useChat.ts'

import Login from './components/user/user.tsx'
import Header from './components/header/Header.tsx'
import RoomList from './components/sidebar/RoomList.tsx'
import OnlineUsers from './components/sidebar/OnlineUsers.tsx'
import Chat from './pages/Chat.tsx'

const panelSx = { ...glass, borderRadius: 5, overflow: 'hidden', display: 'flex', flexDirection: 'column' }
const drawerPaperSx = { sx: { bgcolor: '#0F1224', backgroundImage: 'none', borderColor: 'rgba(255,255,255,0.08)' } }

function App() {
  const [profile, setProfile] = useState(null)
  const chat = useChat(profile)

  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const isWide = useMediaQuery(theme.breakpoints.up('lg'))
  const [roomsDrawer, setRoomsDrawer] = useState(false)
  const [usersPanel, setUsersPanel] = useState(true)
  const [usersDrawer, setUsersDrawer] = useState(false)

  const handleLogin = (p) => {
    localStorage.setItem('profile', JSON.stringify(p))
    setProfile(p)
  }

  const handleSelectRoom = (roomId) => {
    chat.joinRoom(roomId)
    setRoomsDrawer(false)
    setUsersDrawer(false)
  }

  const toggleUsers = () => (isWide ? setUsersPanel((v) => !v) : setUsersDrawer((v) => !v))

  const previews = useMemo(() => {
    const result = {}
    chat.rooms.forEach((room) => {
      const items = chat.visibleItems(room.id)
      result[room.id] = [...items].reverse().find((item) => item.type !== 'system')
    })
    return result
  }, [chat])

  const room = chat.rooms.find((r) => r.id === chat.currentRoom)
  const members = chat.users.filter((u) => u.room === chat.currentRoom)
  const typing = (chat.typingByRoom[chat.currentRoom] ?? []).filter((t) => t.userId !== chat.myId)
  const totalUnread = Object.values(chat.unread).reduce((a, b) => a + b, 0)

  const roomList = (
    <RoomList
      rooms={chat.rooms}
      currentRoom={chat.currentRoom}
      unread={chat.unread}
      users={chat.users}
      previews={previews}
      myId={chat.myId}
      onSelect={handleSelectRoom}
    />
  )

  const onlineUsers = (
    <OnlineUsers
      users={chat.users}
      rooms={chat.rooms}
      currentRoom={chat.currentRoom}
      myId={chat.myId}
      onJoinRoom={handleSelectRoom}
    />
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      {!profile ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Box sx={{ height: '100dvh', display: 'flex', flexDirection: 'column' }}>
          <Header
            profile={profile}
            connected={chat.connected}
            soundOn={chat.soundOn}
            onlineCount={chat.users.length}
            totalUnread={totalUnread}
            showMenu={!isDesktop}
            onOpenRooms={() => setRoomsDrawer(true)}
            onToggleUsers={toggleUsers}
            onToggleSound={chat.toggleSound}
            onLogout={() => setProfile(null)}
          />

          <Box sx={{ flex: 1, minHeight: 0, display: 'flex', gap: 2, p: { xs: 0, md: 2 } }}>
            {isDesktop ? (
              <Box sx={{ ...panelSx, width: 300, flexShrink: 0 }}>{roomList}</Box>
            ) : (
              <Drawer open={roomsDrawer} onClose={() => setRoomsDrawer(false)} PaperProps={drawerPaperSx}>
                <Box sx={{ width: 300, height: '100%', display: 'flex', flexDirection: 'column' }}>{roomList}</Box>
              </Drawer>
            )}

            <Box sx={{ ...panelSx, flex: 1, minWidth: 0, borderRadius: { xs: 0, md: 5 } }}>
              {room ? (
                <Chat
                  key={room.id}
                  room={room}
                  items={chat.visibleItems(room.id)}
                  myId={chat.myId}
                  members={members}
                  typing={typing}
                  onSend={chat.sendMessage}
                  onEdit={chat.editMessage}
                  onDelete={chat.deleteMessage}
                  onReact={chat.reactMessage}
                  onTyping={chat.setTyping}
                  onClear={() => chat.clearRoom(room.id)}
                  onToggleUsers={toggleUsers}
                />
              ) : (
                <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', color: 'text.secondary' }}>
                  Conectando ao servidor...
                </Box>
              )}
            </Box>

            {isWide ? (
              usersPanel && <Box sx={{ ...panelSx, width: 260, flexShrink: 0 }}>{onlineUsers}</Box>
            ) : (
              <Drawer anchor="right" open={usersDrawer} onClose={() => setUsersDrawer(false)} PaperProps={drawerPaperSx}>
                <Box sx={{ width: 280, height: '100%', display: 'flex', flexDirection: 'column' }}>{onlineUsers}</Box>
              </Drawer>
            )}
          </Box>
        </Box>
      )}
    </ThemeProvider>
  )
}

export default App
