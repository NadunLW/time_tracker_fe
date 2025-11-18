"use client"

import React, { useState, useEffect, useRef } from "react"
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { createTask, fetchAllTasks, fetchTask } from "./lib/apiService"
import { Button, Popper } from "@mui/material"

export default function HomePage(){
  const [value, setValue] = useState("")
  const [items, setItems] = useState<string[]>([])

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const [name, setName] = useState("")
  const [ghpd, setGhpd] = useState<number | null>(null)
  const [showHourGoal, setShowHourGoal] = useState(false)
  const defaultDuration = 60 * 5 // 5 minutes
  const [remaining, setRemaining] = useState<number>(defaultDuration)
  const intervalRef = useRef<number | null>(null)

  const options = [
  { value: 'Burns Bay Road' },
  { value: 'Downing Street' },
  { value: 'Wall Street' },
  ];

  const getTasks = async () => {
    try{
      const tasks = await fetchAllTasks()
      console.log('Tasks fetched:', tasks)
      return tasks
    } catch {
      console.error('Failed to fetch tasks')
      return null
    }
  }

  const getTask = async (id: number) => {
    try{
      const task = await fetchTask(id)
      console.log('Task fetched:', task)
      return task
    } catch {
      console.error('Failed to fetch task')
      return null
    }
  }

  const newTask = async (name: string, ghpd: number): Promise<any> => {
    try {
      const newTask = await createTask(name, ghpd)
      return newTask

    } catch {
      console.error('Failed to create task')
    }
  }


  const addItem = () => {
    const v = value.trim()
    if (!v) return
    setItems(prev => {
      const newArr = [...prev, v]
      const newIndex = newArr.length - 1
      setSelectedIndex(newIndex)
      return newArr
    })
    setValue("")
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') addItem()
  }

  useEffect(() => {
    // cleanup on unmount
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [])

  useEffect(() => {
    if (running) {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
      intervalRef.current = window.setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            // stop at zero
            setRunning(false)
            if (intervalRef.current) {
              window.clearInterval(intervalRef.current)
              intervalRef.current = null
            }
            return 0
          }
          return r - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
    // cleanup on change
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [running])

  const startTimer = () => {
    if (remaining <= 0) setRemaining(defaultDuration)
    setRunning(true)
  }

  const endTimer = () => {
    setRunning(false)
    setRemaining(defaultDuration)
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }



  return (
    <>

      <div className="flex justify-center items-center" style={{ minHeight: '100vh' }}>
        <Card sx={{ width: 520 }}>
          <CardHeader title="Time Tracker" />
          <CardContent>
            {selectedIndex === null ? (
              <Box>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Enter a task or time entry"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    //onKeyDown={onKeyDown}
                  />
                  <IconButton color="primary" onClick={() => setShowHourGoal(s => !s)} aria-label="add-hour-goal">
                    <Typography component="span" sx={{ fontWeight: 600, fontSize: 20 }}>+</Typography>
                  </IconButton>
                </Box>
                {showHourGoal && (
                  <Box sx={{ mt: 1 }}>
                    <TextField
                      label="Hour Goal"
                      type="number"
                      size="small"
                      value={ghpd ?? ''}
                      onChange={(e) => {
                        const value = e.target.value
                        if (value === '') {
                          setGhpd(null)
                          return
                        }
                        console.log("Raw goal hours per day input: ", value)
                        setGhpd(Number(value))
                      }}
                    />
                    <Button
                      variant="contained"
                      onClick={async () => {
                        try {
                          await newTask(name, ghpd ?? 0)
                        } catch {
                          console.error('Failed to create task')
                        }
                      }}
                      disabled={name.trim() === ""}
                      sx={{ ml: 1 }}
                    >
                      Create Task
                    </Button>
                  </Box>
                )}
                

                {items.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    {items.map((it, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1,
                          p: 1,
                          mb: 1,
                          cursor: 'pointer',
                        }}
                        onClick={() => setSelectedIndex(idx)}
                      >
                        <Typography variant="body2">{it}</Typography>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            ) : (
              <Box>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    size="small"
                    value={items[selectedIndex]}
                    onChange={(e) => {
                      const newVal = e.target.value
                      setItems(prev => prev.map((it, i) => i === selectedIndex ? newVal : it))
                    }}
                  />
                </Box>

                <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
                  <Typography variant="h4">{formatTime(remaining)}</Typography>

                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <button
                      onClick={startTimer}
                      className="px-4 py-1 bg-green-600 text-white rounded"
                    >
                      Start
                    </button>
                    <button
                      onClick={endTimer}
                      className="px-4 py-1 bg-red-600 text-white rounded"
                    >
                      End
                    </button>
                  </Box>

                  <Box sx={{ mt: 1 }}>
                    <button onClick={() => setSelectedIndex(null)} className="text-sm text-gray-600">Back</button>
                  </Box>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </div>
      <div>
        <Button onClick={getTasks}> Get Tasks</Button>
      </div>
    </>
  ) 
}