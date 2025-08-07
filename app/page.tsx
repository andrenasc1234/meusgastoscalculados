"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { PlusCircle, MinusCircle, Target, TrendingUp, Wallet, Calendar, DollarSign, PieChart, BarChart3, Zap, Shield, Cpu, Activity, CreditCard, Receipt, Settings, AlertTriangle, Clock, Building, Edit, Trash2, Lightbulb, TrendingDown, FileText, Calculator, LineChart } from 'lucide-react'
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts'

interface Transaction {
  id: string
  type: 'income' | 'expense'
  amount: number
  description: string
  category: string
  date: string
  paymentMethod?: 'cash' | 'debit' | 'credit'
  creditCardId?: string
}

interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: string
}

interface CreditCard {
  id: string
  name: string
  limit: number
  currentUsed: number
  dueDate: number // dia do mês
  closingDate: number // dia do mês
  color: string
}

interface Bill {
  id: string
  name: string
  amount: number
  dueDate: number // dia do mês
  category: string
  isRecurring: boolean
  duration?: number // meses (se não for recorrente infinito)
  isPaid: boolean
  paymentDate?: string
  type: 'regular' | 'financing' | 'credit_card'
  installments?: number
  currentInstallment?: number
  creditCardId?: string
  originalAmount?: number // para financiamentos
  interestRate?: number // para financiamentos
  createdAt?: string // data de criação para calcular duração
}

interface SalaryConfig {
  amount: number
  frequency: 'monthly' | 'biweekly' | 'weekly'
  payDay: number // dia do mês ou da semana
}

export default function FinancialControl() {
  const [currentBalance, setCurrentBalance] = useState(0)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [creditCards, setCreditCards] = useState<CreditCard[]>([])
  const [bills, setBills] = useState<Bill[]>([])
  const [salaryConfig, setSalaryConfig] = useState<SalaryConfig>({
    amount: 0,
    frequency: 'monthly',
    payDay: 1
  })
  
  // Form states
  const [transactionForm, setTransactionForm] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    description: '',
    category: '',
    paymentMethod: 'cash' as 'cash' | 'debit' | 'credit',
    creditCardId: ''
  })
  
  const [goalForm, setGoalForm] = useState({
    name: '',
    targetAmount: '',
    deadline: '',
    category: ''
  })

  const [creditCardForm, setCreditCardForm] = useState({
    name: '',
    limit: '',
    dueDate: '',
    closingDate: '',
    color: 'from-blue-500 to-cyan-500'
  })

  const [billForm, setBillForm] = useState({
    name: '',
    amount: '',
    dueDate: '',
    category: '',
    isRecurring: true,
    duration: '',
    type: 'regular' as 'regular' | 'financing' | 'credit_card',
    installments: '',
    creditCardId: '',
    originalAmount: '',
    interestRate: ''
  })

  const [balanceInput, setBalanceInput] = useState('')
  const [projectionMonths, setProjectionMonths] = useState('12')

  // Estados para edição
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null)
  const [editingBill, setEditingBill] = useState<Bill | null>(null)
  const [showTips, setShowTips] = useState(true)

  // Load data from localStorage
  useEffect(() => {
    const savedBalance = localStorage.getItem('currentBalance')
    const savedTransactions = localStorage.getItem('transactions')
    const savedGoals = localStorage.getItem('goals')
    const savedCreditCards = localStorage.getItem('creditCards')
    const savedBills = localStorage.getItem('bills')
    const savedSalary = localStorage.getItem('salaryConfig')
    
    if (savedBalance) setCurrentBalance(parseFloat(savedBalance))
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions))
    if (savedGoals) setGoals(JSON.parse(savedGoals))
    if (savedCreditCards) setCreditCards(JSON.parse(savedCreditCards))
    if (savedBills) {
      const loadedBills = JSON.parse(savedBills)
      // Adicionar createdAt para contas antigas que não têm
      const billsWithCreatedAt = loadedBills.map((bill: Bill) => ({
        ...bill,
        createdAt: bill.createdAt || new Date().toISOString()
      }))
      setBills(billsWithCreatedAt)
    }
    if (savedSalary) setSalaryConfig(JSON.parse(savedSalary))
  }, [])

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('currentBalance', currentBalance.toString())
  }, [currentBalance])

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('goals', JSON.stringify(goals))
  }, [goals])

  useEffect(() => {
    localStorage.setItem('creditCards', JSON.stringify(creditCards))
  }, [creditCards])

  useEffect(() => {
    localStorage.setItem('bills', JSON.stringify(bills))
  }, [bills])

  useEffect(() => {
    localStorage.setItem('salaryConfig', JSON.stringify(salaryConfig))
  }, [salaryConfig])

  const categories = [
    'Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Educação', 
    'Entretenimento', 'Roupas', 'Investimentos', 'Outros'
  ]

  const cardColors = [
    'from-blue-500 to-cyan-500',
    'from-purple-500 to-pink-500',
    'from-green-500 to-emerald-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-purple-500',
    'from-teal-500 to-cyan-500'
  ]

  const addTransaction = () => {
    if (!transactionForm.amount || !transactionForm.description || !transactionForm.category) return

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: transactionForm.type,
      amount: parseFloat(transactionForm.amount),
      description: transactionForm.description,
      category: transactionForm.category,
      date: new Date().toISOString().split('T')[0],
      paymentMethod: transactionForm.paymentMethod,
      creditCardId: transactionForm.creditCardId
    }

    setTransactions([newTransaction, ...transactions])
    
    // Update balance (only for cash and debit)
    if (transactionForm.paymentMethod !== 'credit') {
      if (transactionForm.type === 'income') {
        setCurrentBalance(prev => prev + parseFloat(transactionForm.amount))
      } else {
        setCurrentBalance(prev => prev - parseFloat(transactionForm.amount))
      }
    }

    // Update credit card usage
    if (transactionForm.paymentMethod === 'credit' && transactionForm.creditCardId) {
      setCreditCards(cards => cards.map(card => 
        card.id === transactionForm.creditCardId
          ? { ...card, currentUsed: card.currentUsed + parseFloat(transactionForm.amount) }
          : card
      ))
    }

    // Reset form
    setTransactionForm({
      type: 'expense',
      amount: '',
      description: '',
      category: '',
      paymentMethod: 'cash',
      creditCardId: ''
    })
  }

  const addGoal = () => {
    if (!goalForm.name || !goalForm.targetAmount || !goalForm.deadline || !goalForm.category) return

    const newGoal: Goal = {
      id: Date.now().toString(),
      name: goalForm.name,
      targetAmount: parseFloat(goalForm.targetAmount),
      currentAmount: 0,
      deadline: goalForm.deadline,
      category: goalForm.category
    }

    setGoals([...goals, newGoal])
    
    // Reset form
    setGoalForm({
      name: '',
      targetAmount: '',
      deadline: '',
      category: ''
    })
  }

  const addCreditCard = () => {
    if (!creditCardForm.name || !creditCardForm.limit || !creditCardForm.dueDate || !creditCardForm.closingDate) return

    const newCard: CreditCard = {
      id: Date.now().toString(),
      name: creditCardForm.name,
      limit: parseFloat(creditCardForm.limit),
      currentUsed: 0,
      dueDate: parseInt(creditCardForm.dueDate),
      closingDate: parseInt(creditCardForm.closingDate),
      color: creditCardForm.color
    }

    setCreditCards([...creditCards, newCard])
    
    // Reset form
    setCreditCardForm({
      name: '',
      limit: '',
      dueDate: '',
      closingDate: '',
      color: 'from-blue-500 to-cyan-500'
    })
  }

  const editCreditCard = (card: CreditCard) => {
    setEditingCard(card)
    setCreditCardForm({
      name: card.name,
      limit: card.limit.toString(),
      dueDate: card.dueDate.toString(),
      closingDate: card.closingDate.toString(),
      color: card.color
    })
  }

  const updateCreditCard = () => {
    if (!editingCard || !creditCardForm.name || !creditCardForm.limit || !creditCardForm.dueDate || !creditCardForm.closingDate) return

    setCreditCards(cards => cards.map(card => 
      card.id === editingCard.id
        ? {
            ...card,
            name: creditCardForm.name,
            limit: parseFloat(creditCardForm.limit),
            dueDate: parseInt(creditCardForm.dueDate),
            closingDate: parseInt(creditCardForm.closingDate),
            color: creditCardForm.color
          }
        : card
    ))

    // Reset form and editing state
    setEditingCard(null)
    setCreditCardForm({
      name: '',
      limit: '',
      dueDate: '',
      closingDate: '',
      color: 'from-blue-500 to-cyan-500'
    })
  }

  const deleteCreditCard = (cardId: string) => {
    // Remove transactions related to this card
    setTransactions(transactions.filter(t => t.creditCardId !== cardId))
    
    // Remove bills related to this card
    setBills(bills.filter(b => b.creditCardId !== cardId))
    
    // Remove the card
    setCreditCards(cards => cards.filter(c => c.id !== cardId))
  }

  const cancelCardEdit = () => {
    setEditingCard(null)
    setCreditCardForm({
      name: '',
      limit: '',
      dueDate: '',
      closingDate: '',
      color: 'from-blue-500 to-cyan-500'
    })
  }

  const addBill = () => {
    if (!billForm.name || !billForm.amount || !billForm.dueDate || !billForm.category) return

    let newBill: Bill = {
      id: Date.now().toString(),
      name: billForm.name,
      amount: parseFloat(billForm.amount),
      dueDate: parseInt(billForm.dueDate),
      category: billForm.category,
      isRecurring: billForm.isRecurring,
      duration: billForm.duration ? parseInt(billForm.duration) : undefined,
      isPaid: false,
      type: billForm.type,
      createdAt: new Date().toISOString()
    }

    // Adicionar campos específicos baseado no tipo
    if (billForm.type === 'financing') {
      newBill = {
        ...newBill,
        installments: parseInt(billForm.installments),
        currentInstallment: 1,
        originalAmount: parseFloat(billForm.originalAmount),
        interestRate: parseFloat(billForm.interestRate)
      }
    } else if (billForm.type === 'credit_card') {
      newBill = {
        ...newBill,
        creditCardId: billForm.creditCardId
      }
    }

    setBills([...bills, newBill])
    
    // Reset form
    setBillForm({
      name: '',
      amount: '',
      dueDate: '',
      category: '',
      isRecurring: true,
      duration: '',
      type: 'regular',
      installments: '',
      creditCardId: '',
      originalAmount: '',
      interestRate: ''
    })
  }

  // Funções para editar e excluir contas
  const editBill = (bill: Bill) => {
    setEditingBill(bill)
    setBillForm({
      name: bill.name,
      amount: bill.amount.toString(),
      dueDate: bill.dueDate.toString(),
      category: bill.category,
      isRecurring: bill.isRecurring,
      duration: bill.duration?.toString() || '',
      type: bill.type,
      installments: bill.installments?.toString() || '',
      creditCardId: bill.creditCardId || '',
      originalAmount: bill.originalAmount?.toString() || '',
      interestRate: bill.interestRate?.toString() || ''
    })
  }

  const updateBill = () => {
    if (!editingBill || !billForm.name || !billForm.amount || !billForm.dueDate || !billForm.category) return

    let updatedBill: Bill = {
      ...editingBill,
      name: billForm.name,
      amount: parseFloat(billForm.amount),
      dueDate: parseInt(billForm.dueDate),
      category: billForm.category,
      isRecurring: billForm.isRecurring,
      duration: billForm.duration ? parseInt(billForm.duration) : undefined,
      type: billForm.type
    }

    // Atualizar campos específicos baseado no tipo
    if (billForm.type === 'financing') {
      updatedBill = {
        ...updatedBill,
        installments: parseInt(billForm.installments),
        originalAmount: parseFloat(billForm.originalAmount),
        interestRate: parseFloat(billForm.interestRate)
      }
    } else if (billForm.type === 'credit_card') {
      updatedBill = {
        ...updatedBill,
        creditCardId: billForm.creditCardId
      }
    }

    setBills(bills.map(bill => 
      bill.id === editingBill.id ? updatedBill : bill
    ))

    // Reset form and editing state
    setEditingBill(null)
    setBillForm({
      name: '',
      amount: '',
      dueDate: '',
      category: '',
      isRecurring: true,
      duration: '',
      type: 'regular',
      installments: '',
      creditCardId: '',
      originalAmount: '',
      interestRate: ''
    })
  }

  const deleteBill = (billId: string) => {
    setBills(bills.filter(b => b.id !== billId))
  }

  const cancelBillEdit = () => {
    setEditingBill(null)
    setBillForm({
      name: '',
      amount: '',
      dueDate: '',
      category: '',
      isRecurring: true,
      duration: '',
      type: 'regular',
      installments: '',
      creditCardId: '',
      originalAmount: '',
      interestRate: ''
    })
  }

  const updateBalance = () => {
    if (balanceInput) {
      setCurrentBalance(parseFloat(balanceInput))
      setBalanceInput('')
    }
  }

  const addToGoal = (goalId: string, amount: number) => {
    setGoals(goals.map(goal => 
      goal.id === goalId 
        ? { ...goal, currentAmount: goal.currentAmount + amount }
        : goal
    ))
  }

  const deleteTransaction = (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId)
    if (!transaction) return

    // Reverter o impacto no saldo (apenas para cash e debit)
    if (transaction.paymentMethod !== 'credit') {
      if (transaction.type === 'income') {
        setCurrentBalance(prev => prev - transaction.amount)
      } else {
        setCurrentBalance(prev => prev + transaction.amount)
      }
    }

    // Reverter o impacto no cartão de crédito
    if (transaction.paymentMethod === 'credit' && transaction.creditCardId) {
      setCreditCards(cards => cards.map(card => 
        card.id === transaction.creditCardId
          ? { ...card, currentUsed: card.currentUsed - transaction.amount }
          : card
      ))
    }

    // Remover a transação
    setTransactions(transactions.filter(t => t.id !== transactionId))
  }

  const editTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction)
    setTransactionForm({
      type: transaction.type,
      amount: transaction.amount.toString(),
      description: transaction.description,
      category: transaction.category,
      paymentMethod: transaction.paymentMethod || 'cash',
      creditCardId: transaction.creditCardId || ''
    })
  }

  const updateTransaction = () => {
    if (!editingTransaction || !transactionForm.amount || !transactionForm.description || !transactionForm.category) return

    // Reverter transação original
    deleteTransaction(editingTransaction.id)
    
    // Adicionar nova transação
    addTransaction()
    
    // Limpar edição
    setEditingTransaction(null)
  }

  const cancelEdit = () => {
    setEditingTransaction(null)
    setTransactionForm({
      type: 'expense',
      amount: '',
      description: '',
      category: '',
      paymentMethod: 'cash',
      creditCardId: ''
    })
  }

  const toggleBillPaid = (billId: string) => {
    setBills(bills.map(bill => 
      bill.id === billId 
        ? { 
            ...bill, 
            isPaid: !bill.isPaid,
            paymentDate: !bill.isPaid ? new Date().toISOString().split('T')[0] : undefined
          }
        : bill
    ))
  }

  const payBill = (bill: Bill) => {
    // Add as expense transaction
    const billTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'expense',
      amount: bill.amount,
      description: `Pagamento: ${bill.name}`,
      category: bill.category,
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'debit'
    }

    setTransactions([billTransaction, ...transactions])
    setCurrentBalance(prev => prev - bill.amount)
    toggleBillPaid(bill.id)

    // Se for financiamento, avançar parcela
    if (bill.type === 'financing' && bill.installments && bill.currentInstallment) {
      if (bill.currentInstallment < bill.installments) {
        setBills(bills.map(b => 
          b.id === bill.id 
            ? { ...b, currentInstallment: (b.currentInstallment || 0) + 1, isPaid: false }
            : b
        ))
      } else {
        // Financiamento concluído, remover
        setBills(bills.filter(b => b.id !== bill.id))
      }
    }
  }

  // Função para verificar se uma conta ainda está ativa em um determinado mês
  const isBillActiveInMonth = (bill: Bill, monthsFromNow: number): boolean => {
    if (bill.isRecurring && !bill.duration) {
      return true // Conta recorrente infinita
    }

    const billCreationDate = new Date(bill.createdAt || new Date())
    const currentDate = new Date()
    
    // Calculate months passed since bill creation up to the current month
    const monthsSinceCreation = (currentDate.getFullYear() - billCreationDate.getFullYear()) * 12 + (currentDate.getMonth() - billCreationDate.getMonth())

    // Total months passed including the projected months
    const totalMonthsPassedIncludingProjection = monthsSinceCreation + monthsFromNow

    if (bill.type === 'financing' && bill.installments) {
      // For financing, check if the current projected installment is within total installments
      return ((bill.currentInstallment || 1) + monthsFromNow) <= bill.installments
    }

    if (bill.duration) {
      // For regular bills with duration, check if total months passed is less than duration
      return totalMonthsPassedIncludingProjection < bill.duration
    }

    return true // Default to active if no specific duration/installments
  }

  // Calculate overall statistics
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  // Calculate statistics for current month
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const currentMonthIncomeActual = transactions
    .filter(t => t.type === 'income' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
    .reduce((sum, t) => sum + t.amount, 0)

  const currentMonthExpenseActual = transactions
    .filter(t => t.type === 'expense' && t.paymentMethod !== 'credit' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
    .reduce((sum, t) => sum + t.amount, 0)

  const monthlyBillsTotal = bills.reduce((sum, bill) => sum + bill.amount, 0)

  const realMonthlyIncome = salaryConfig.amount + currentMonthIncomeActual
  const realMonthlyExpenses = monthlyBillsTotal + currentMonthExpenseActual
  const monthlyNet = realMonthlyIncome - realMonthlyExpenses

  // Projeção detalhada corrigida considerando duração das contas
  const getDetailedProjection = () => {
    const monthsToProject = parseInt(projectionMonths)
    const projections = []
    let runningBalance = currentBalance
    const baseVariableExpensesPerMonth = currentMonthExpenseActual // Assume current month's variable spending as baseline

    for (let i = 0; i < monthsToProject; i++) { // i = 0 for current month, 1 for next, etc.
      // Calcular contas ativas neste mês da projeção
      const projectedFixedExpensesThisMonth = bills
        .filter(bill => isBillActiveInMonth(bill, i))
        .reduce((sum, bill) => sum + bill.amount, 0)
      
      const projectedIncomeThisMonth = salaryConfig.amount // Assuming salary is the main recurring income
      const totalExpensesThisMonth = projectedFixedExpensesThisMonth + baseVariableExpensesPerMonth
      
      const netThisMonth = projectedIncomeThisMonth - totalExpensesThisMonth
      
      runningBalance = runningBalance + netThisMonth
      
      projections.push({
        month: i + 1, // Month number for display
        balance: runningBalance,
        income: projectedIncomeThisMonth,
        expenses: totalExpensesThisMonth,
        fixedExpenses: projectedFixedExpensesThisMonth,
        variableExpenses: baseVariableExpensesPerMonth,
        net: netThisMonth,
        activeBills: bills.filter(bill => isBillActiveInMonth(bill, i)).length
      })
    }

    return projections
  }

  const projectionData = getDetailedProjection()
  const finalProjectedBalance = projectionData[projectionData.length - 1]?.balance || currentBalance

  const unpaidBills = bills.filter(bill => !bill.isPaid)
  const upcomingBills = bills.filter(bill => {
    const today = new Date().getDate()
    return bill.dueDate >= today && bill.dueDate <= today + 7 && !bill.isPaid
  })

  // Credit card calculations
  const totalCreditUsed = creditCards.reduce((sum, card) => sum + card.currentUsed, 0)
  const totalCreditLimit = creditCards.reduce((sum, card) => sum + card.limit, 0)
  const creditUtilization = totalCreditLimit > 0 ? (totalCreditUsed / totalCreditLimit) * 100 : 0

  // Expenses by category
  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

  // Dados para gráficos de evolução temporal
  const getEvolutionData = () => {
    const last6Months = []
    const now = new Date()
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      
      const monthTransactions = transactions.filter(t => 
        t.date.startsWith(monthKey)
      )
      
      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0)
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)
      
      last6Months.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
        income,
        expenses,
        net: income - expenses
      })
    }
    
    return last6Months
  }

  const evolutionData = getEvolutionData()

  // Dados para gráfico de gastos por categoria
  const categoryData = Object.entries(expensesByCategory).map(([category, amount]) => ({
    category,
    amount,
    percentage: totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : '0.0' // Adicionado verificação para totalExpenses > 0
  })).sort((a, b) => b.amount - a.amount).slice(0, 6)

  const getFinancialTips = () => {
    const tips = []
    const savingsRate = realMonthlyIncome > 0 ? (monthlyNet / realMonthlyIncome) * 100 : 0
    
    // Dicas baseadas na taxa de economia
    if (savingsRate < 10) {
      tips.push({
        type: 'warning',
        title: 'Taxa de Economia Baixa',
        message: 'Tente economizar pelo menos 10% da sua renda mensal. Considere revisar seus gastos variáveis.',
        icon: '⚠️'
      })
    } else if (savingsRate > 20) {
      tips.push({
        type: 'success',
        title: 'Excelente Controle!',
        message: 'Você está economizando mais de 20% da renda. Continue assim!',
        icon: '🎯'
      })
    }

    // Dicas baseadas no uso do cartão
    if (creditUtilization > 70) {
      tips.push({
        type: 'danger',
        title: 'Alto Uso do Cartão',
        message: 'Uso acima de 70% pode afetar seu score. Tente manter abaixo de 30%.',
        icon: '💳'
      })
    }

    // Dicas baseadas no saldo
    if (currentBalance < monthlyBillsTotal) {
      tips.push({
        type: 'danger',
        title: 'Saldo Insuficiente',
        message: 'Seu saldo atual não cobre as contas mensais. Priorize receitas.',
        icon: '🚨'
      })
    }

    // Dicas baseadas nas metas
    const activeGoals = goals.filter(g => new Date(g.deadline) > new Date())
    if (activeGoals.length === 0) {
      tips.push({
        type: 'info',
        title: 'Defina Metas',
        message: 'Ter objetivos financeiros claros ajuda a manter o foco na economia.',
        icon: '🎯'
      })
    }

    return tips
  }

  const getFinancialHealth = () => {
    const savingsRate = realMonthlyIncome > 0 ? (monthlyNet / realMonthlyIncome) * 100 : 0
    const emergencyFund = monthlyBillsTotal > 0 ? currentBalance / monthlyBillsTotal : Infinity // meses de reserva
    
    let score = 0
    let status = ''
    let color = ''
    let recommendations = []

    // Calcular score (0-100)
    if (savingsRate >= 20) score += 30
    else if (savingsRate >= 10) score += 20
    else if (savingsRate >= 5) score += 10

    if (emergencyFund >= 6) score += 25
    else if (emergencyFund >= 3) score += 15
    else if (emergencyFund >= 1) score += 10

    if (creditUtilization <= 30) score += 20
    else if (creditUtilization <= 50) score += 15
    else if (creditUtilization <= 70) score += 10

    if (unpaidBills.length === 0) score += 15
    else if (unpaidBills.length <= 2) score += 10

    if (goals.length > 0) score += 10

    // Definir status
    if (score >= 80) {
      status = 'Excelente'
      color = 'from-green-400 to-emerald-400'
      recommendations.push('Continue mantendo esse excelente controle financeiro!')
    } else if (score >= 60) {
      status = 'Boa'
      color = 'from-blue-400 to-cyan-400'
      recommendations.push('Você está no caminho certo. Considere aumentar sua reserva de emergência.')
    } else if (score >= 40) {
      status = 'Regular'
      color = 'from-yellow-400 to-orange-400'
      recommendations.push('Foque em reduzir gastos e aumentar sua taxa de economia.')
    } else {
      status = 'Crítica'
      color = 'from-red-400 to-pink-400'
      recommendations.push('Situação requer atenção imediata. Revise todos os gastos.')
    }

    return { score, status, color, recommendations, savingsRate, emergencyFund }
  }

  const canMakeExpense = (amount: number) => {
    const afterExpense = currentBalance - amount
    
    if (afterExpense < 0) {
      return {
        canSpend: false,
        reason: 'Saldo insuficiente',
        recommendation: 'Aguarde próxima receita ou use cartão de crédito'
      }
    }
    
    if (afterExpense < monthlyBillsTotal) {
      return {
        canSpend: false,
        reason: 'Comprometeria pagamento das contas',
        recommendation: 'Reserve esse valor para contas essenciais'
      }
    }
    
    if (monthlyNet < 0 && amount > 100) {
      return {
        canSpend: false,
        reason: 'Gastos já excedem receita mensal',
        recommendation: 'Evite gastos não essenciais acima de R$ 100'
      }
    }
    
    return {
      canSpend: true,
      reason: 'Gasto dentro do orçamento',
      recommendation: 'Você pode fazer este gasto com segurança'
    }
  }

  const financialTips = getFinancialTips()
  const healthData = getFinancialHealth()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto p-4 space-y-8">
        {/* Futuristic Header */}
        <div className="text-center space-y-4 py-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
              <Cpu className="h-8 w-8 text-cyan-400" />
            </div>
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
            <div className="p-3 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
              <Shield className="h-8 w-8 text-purple-400" />
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            NEXUS FINANCIAL
          </h1>
          <p className="text-xl text-gray-300 font-light tracking-wide">
            Sistema Avançado de Controle Financeiro
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-cyan-400">
            <Activity className="h-4 w-4 animate-pulse" />
            <span>Sistema Online</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Enhanced Balance Card with Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Balance */}
          <Card className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-cyan-500/30 backdrop-blur-xl">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5"></div>
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
            <CardHeader className="relative">
              <CardTitle className="flex items-center gap-3 text-2xl">
                <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
                  <Wallet className="h-6 w-6 text-cyan-400" />
                </div>
                <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Saldo Atual
                </span>
                <div className="ml-auto flex items-center gap-2 text-sm text-green-400">
                  <Zap className="h-4 w-4" />
                  <span>Ativo</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="relative space-y-4">
              <div className="text-5xl font-bold mb-6 bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
                R$ {currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="flex gap-3">
                <Input
                  placeholder="Atualizar saldo"
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  type="number"
                  className="flex-1 bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:ring-cyan-500/20"
                />
                <Button 
                  onClick={updateBalance} 
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 border-0 shadow-lg shadow-cyan-500/25 transition-all duration-300"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Atualizar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Alerts */}
          <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-orange-500/30 backdrop-blur-xl">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-500 to-transparent"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <AlertTriangle className="h-5 w-5 text-orange-400" />
                <span className="text-orange-400">Alertas</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingBills.length > 0 && (
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <p className="text-yellow-400 text-sm font-medium">
                    {upcomingBills.length} conta(s) vencendo em 7 dias
                  </p>
                </div>
              )}
              {creditUtilization > 80 && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <p className="text-red-400 text-sm font-medium">
                    Uso do cartão: {creditUtilization.toFixed(1)}%
                  </p>
                </div>
              )}
              {salaryConfig.amount === 0 && (
                <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-blue-400 text-sm font-medium">
                    Configure seu salário
                  </p>
                </div>
              )}
              {upcomingBills.length === 0 && creditUtilization <= 80 && salaryConfig.amount > 0 && (
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-green-400 text-sm font-medium">
                    ✓ Tudo sob controle!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {[
            { title: "Receita Total", value: totalIncome, color: "from-green-400 to-emerald-400", icon: TrendingUp, bg: "from-green-500/10 to-emerald-500/10", border: "border-green-500/30" },
            { title: "Gastos Total", value: totalExpenses, color: "from-red-400 to-pink-400", icon: MinusCircle, bg: "from-red-500/10 to-pink-500/10", border: "border-red-500/30" },
            { title: "Contas Mensais", value: monthlyBillsTotal, color: "from-orange-400 to-yellow-400", icon: Receipt, bg: "from-orange-500/10 to-yellow-500/10", border: "border-orange-500/30" },
            { title: "Crédito Usado", value: totalCreditUsed, color: "from-purple-400 to-pink-400", icon: CreditCard, bg: "from-purple-500/10 to-pink-500/10", border: "border-purple-500/30" },
            { title: "Salário Config.", value: salaryConfig.amount, color: "from-blue-400 to-cyan-400", icon: Building, bg: "from-blue-500/10 to-cyan-500/10", border: "border-blue-500/30" }
          ].map((stat, index) => (
            <Card key={index} className={`relative overflow-hidden bg-gradient-to-br ${stat.bg} border ${stat.border} backdrop-blur-xl hover:scale-105 transition-all duration-300 group`}>
              <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardHeader className="pb-2 relative">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-medium text-gray-300">{stat.title}</CardTitle>
                  <stat.icon className={`h-4 w-4 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
                </div>
              </CardHeader>
              <CardContent className="relative">
                <div className={`text-lg font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                  R$ {stat.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Gráficos de Evolução Temporal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Evolução Mensal */}
          <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-blue-500/30 backdrop-blur-xl">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                  <LineChart className="h-5 w-5 text-blue-400" />
                </div>
                <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Evolução Mensal
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={evolutionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, '']}
                    />
                    <Area type="monotone" dataKey="income" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="expenses" stackId="2" stroke="#EF4444" fill="#EF4444" fillOpacity={0.3} />
                    <Line type="monotone" dataKey="net" stroke="#06B6D4" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Gastos por Categoria */}
          <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-purple-500/30 backdrop-blur-xl">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                  <BarChart3 className="h-5 w-5 text-purple-400" />
                </div>
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Gastos por Categoria
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="category" stroke="#9CA3AF" angle={-45} textAnchor="end" height={80} />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Valor']}
                    />
                    <Bar dataKey="amount" fill="url(#colorGradient)" />
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#EC4899" stopOpacity={0.8}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Financial Health & Tips Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Financial Health Score */}
          <Card className="lg:col-span-2 bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-green-500/30 backdrop-blur-xl">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-green-500 to-transparent"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30">
                  <Activity className="h-5 w-5 text-green-400" />
                </div>
                <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                  Saúde Financeira
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <div className="relative w-32 h-32 mx-auto">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-gray-700 to-gray-600"></div>
                  <div 
                    className={`absolute inset-0 rounded-full bg-gradient-to-r ${healthData.color} opacity-20`}
                    style={{
                      background: `conic-gradient(from 0deg, hsl(var(--green-500)) ${healthData.score * 3.6}deg, transparent ${healthData.score * 3.6}deg)`
                    }}
                  ></div>
                  <div className="absolute inset-4 rounded-full bg-gray-900 flex items-center justify-center">
                    <div className="text-center">
                      <div className={`text-2xl font-bold bg-gradient-to-r ${healthData.color} bg-clip-text text-transparent`}>
                        {healthData.score}
                      </div>
                      <div className="text-xs text-gray-400">pontos</div>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className={`text-xl font-bold bg-gradient-to-r ${healthData.color} bg-clip-text text-transparent`}>
                    {healthData.status}
                  </h3>
                  <p className="text-gray-400 text-sm">Status da sua saúde financeira</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-blue-400 text-sm">Taxa de Economia</p>
                  <p className="text-white font-bold">{healthData.savingsRate.toFixed(1)}%</p>
                </div>
                <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                  <p className="text-purple-400 text-sm">Reserva de Emergência</p>
                  <p className="text-white font-bold">{healthData.emergencyFund.toFixed(1)} meses</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-gray-300">Recomendações:</h4>
                {healthData.recommendations.map((rec, index) => (
                  <p key={index} className="text-sm text-gray-400 flex items-start gap-2">
                    <span className="text-cyan-400">•</span>
                    {rec}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Smart Tips */}
          <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-yellow-500/30 backdrop-blur-xl">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30">
                  <Lightbulb className="h-5 w-5 text-yellow-400" />
                </div>
                <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  Dicas Inteligentes
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {showTips && (
                <div className="space-y-4 max-h-80 overflow-y-auto custom-scrollbar">
                  {financialTips.map((tip, index) => (
                    <div key={index} className={`p-4 rounded-lg border ${
                      tip.type === 'success' ? 'bg-green-500/10 border-green-500/30' :
                      tip.type === 'warning' ? 'bg-yellow-500/10 border-yellow-500/30' :
                      tip.type === 'danger' ? 'bg-red-500/10 border-red-500/30' :
                      'bg-blue-500/10 border-blue-500/30'
                    }`}>
                      <div className="flex items-start gap-3">
                        <span className="text-lg">{tip.icon}</span>
                        <div>
                          <h4 className={`font-medium ${
                            tip.type === 'success' ? 'text-green-400' :
                            tip.type === 'warning' ? 'text-yellow-400' :
                            tip.type === 'danger' ? 'text-red-400' :
                            'text-blue-400'
                          }`}>
                            {tip.title}
                          </h4>
                          <p className="text-sm text-gray-300 mt-1">{tip.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {financialTips.length === 0 && (
                    <div className="text-center py-8">
                      <div className="p-3 rounded-full bg-green-500/20 border border-green-500/30 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                        <span className="text-lg">✨</span>
                      </div>
                      <p className="text-green-400 font-medium">Tudo perfeito!</p>
                      <p className="text-sm text-gray-400 mt-1">Sua situação financeira está equilibrada</p>
                    </div>
                  )}
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTips(!showTips)}
                className="w-full mt-4 border-yellow-500/50 hover:bg-yellow-500/10"
              >
                {showTips ? 'Ocultar Dicas' : 'Mostrar Dicas'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Expense Analyzer */}
        <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-blue-500/30 backdrop-blur-xl">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                <TrendingDown className="h-5 w-5 text-blue-400" />
              </div>
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Analisador de Gastos
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-3">
                <Input
                  type="number"
                  placeholder="Valor do gasto (R$)"
                  className="flex-1 bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-blue-500/50 focus:ring-blue-500/20"
                  onChange={(e) => {
                    const amount = parseFloat(e.target.value) || 0
                    if (amount > 0) {
                      const analysis = canMakeExpense(amount)
                      // Mostrar resultado da análise
                      const resultDiv = document.getElementById('expense-analysis')
                      if (resultDiv) {
                        resultDiv.innerHTML = `
                          <div class="p-4 rounded-lg border ${analysis.canSpend ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}">
                            <div class="flex items-center gap-2 mb-2">
                              <span class="text-lg">${analysis.canSpend ? '✅' : '❌'}</span>
                              <span class="font-medium ${analysis.canSpend ? 'text-green-400' : 'text-red-400'}">${analysis.reason}</span>
                            </div>
                            <p class="text-sm text-gray-300">${analysis.recommendation}</p>
                          </div>
                        `
                      }
                    }
                  }}
                />
                <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600">
                  Analisar
                </Button>
              </div>
              <div id="expense-analysis" className="min-h-[60px] flex items-center justify-center">
                <p className="text-gray-500 text-sm">Digite um valor para analisar se você pode fazer este gasto</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Tabs */}
        <Tabs defaultValue="transactions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-gray-800/50 border border-gray-700/50 backdrop-blur-xl">
            {[
              { value: "transactions", label: "Transações", icon: Activity },
              { value: "goals", label: "Metas", icon: Target },
              { value: "cards", label: "Cartões", icon: CreditCard },
              { value: "bills", label: "Contas", icon: Receipt },
              { value: "projections", label: "Projeções", icon: TrendingUp },
              { value: "settings", label: "Config", icon: Settings }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.value}
                value={tab.value} 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-blue-500/20 data-[state=active]:border-cyan-500/50 data-[state=active]:text-cyan-400 text-gray-400 hover:text-white transition-all duration-300 text-xs"
              >
                <tab.icon className="h-3 w-3 mr-1" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Enhanced Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Enhanced Add Transaction Form */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-purple-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                      <PlusCircle className="h-5 w-5 text-purple-400" />
                    </div>
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                      {editingTransaction ? 'Editar Transação' : 'Nova Transação'}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant={transactionForm.type === 'income' ? 'default' : 'outline'}
                      onClick={() => setTransactionForm({...transactionForm, type: 'income'})}
                      className={`flex items-center gap-2 transition-all duration-300 ${
                        transactionForm.type === 'income' 
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg shadow-green-500/25' 
                          : 'border-gray-600 hover:border-green-500/50 hover:bg-green-500/10'
                      }`}
                    >
                      <PlusCircle className="h-4 w-4" />
                      Receita
                    </Button>
                    <Button
                      variant={transactionForm.type === 'expense' ? 'default' : 'outline'}
                      onClick={() => setTransactionForm({...transactionForm, type: 'expense'})}
                      className={`flex items-center gap-2 transition-all duration-300 ${
                        transactionForm.type === 'expense' 
                          ? 'bg-gradient-to-r from-red-500 to-pink-500 shadow-lg shadow-red-500/25' 
                          : 'border-gray-600 hover:border-red-500/50 hover:bg-red-500/10'
                      }`}
                    >
                      <MinusCircle className="h-4 w-4" />
                      Despesa
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="amount" className="text-gray-300">Valor</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0,00"
                      value={transactionForm.amount}
                      onChange={(e) => setTransactionForm({...transactionForm, amount: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:ring-cyan-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-gray-300">Descrição</Label>
                    <Input
                      id="description"
                      placeholder="Ex: Compra no supermercado"
                      value={transactionForm.description}
                      onChange={(e) => setTransactionForm({...transactionForm, description: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:ring-cyan-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-gray-300">Categoria</Label>
                    <Select value={transactionForm.category} onValueChange={(value) => setTransactionForm({...transactionForm, category: value})}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-cyan-500/50 focus:ring-cyan-500/20">
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {categories.map(category => (
                          <SelectItem key={category} value={category} className="text-white hover:bg-gray-700">
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {transactionForm.type === 'expense' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="paymentMethod" className="text-gray-300">Forma de Pagamento</Label>
                        <Select value={transactionForm.paymentMethod} onValueChange={(value: 'cash' | 'debit' | 'credit') => setTransactionForm({...transactionForm, paymentMethod: value})}>
                          <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-cyan-500/50 focus:ring-cyan-500/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-700">
                            <SelectItem value="cash" className="text-white hover:bg-gray-700">Dinheiro</SelectItem>
                            <SelectItem value="debit" className="text-white hover:bg-gray-700">Débito</SelectItem>
                            <SelectItem value="credit" className="text-white hover:bg-gray-700">Crédito</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {transactionForm.paymentMethod === 'credit' && (
                        <div className="space-y-2">
                          <Label htmlFor="creditCard" className="text-gray-300">Cartão de Crédito</Label>
                          <Select value={transactionForm.creditCardId} onValueChange={(value) => setTransactionForm({...transactionForm, creditCardId: value})}>
                            <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-cyan-500/50 focus:ring-cyan-500/20">
                              <SelectValue placeholder="Selecione um cartão" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700">
                              {creditCards.map(card => (
                                <SelectItem key={card.id} value={card.id} className="text-white hover:bg-gray-700">
                                  {card.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </>
                  )}

                  <div className="flex gap-3">
                    {editingTransaction && (
                      <Button 
                        onClick={cancelEdit} 
                        variant="outline"
                        className="flex-1 border-gray-600 hover:border-red-500/50 hover:bg-red-500/10"
                      >
                        Cancelar
                      </Button>
                    )}
                    <Button 
                      onClick={editingTransaction ? updateTransaction : addTransaction} 
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/25 transition-all duration-300"
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      {editingTransaction ? 'Atualizar' : 'Processar'} Transação
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Transactions */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-cyan-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
                      <Activity className="h-5 w-5 text-cyan-400" />
                    </div>
                    <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      Atividade Recente
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
                    {transactions.slice(0, 10).map(transaction => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-gray-700/30 to-gray-800/30 border border-gray-600/30 hover:border-cyan-500/30 transition-all duration-300 group">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-full ${
                            transaction.type === 'income' 
                              ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30' 
                              : 'bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/30'
                          }`}>
                            {transaction.type === 'income' ? (
                              <PlusCircle className="h-4 w-4 text-green-400" />
                            ) : (
                              <MinusCircle className="h-4 w-4 text-red-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-white group-hover:text-cyan-400 transition-colors">
                              {transaction.description}
                            </p>
                            <div className="flex gap-2">
                              <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                                {transaction.category}
                              </Badge>
                              {transaction.paymentMethod && (
                                <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                                  {transaction.paymentMethod === 'cash' ? 'Dinheiro' : 
                                   transaction.paymentMethod === 'debit' ? 'Débito' : 'Crédito'}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className={`font-bold ${
                              transaction.type === 'income' 
                                ? 'text-green-400' 
                                : 'text-red-400'
                            }`}>
                              {transaction.type === 'income' ? '+' : '-'}R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </p>
                            <p className="text-sm text-gray-500">
                              {new Date(transaction.date).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => editTransaction(transaction)}
                              className="h-8 w-8 p-0 border-blue-500/50 hover:bg-blue-500/20"
                            >
                              <Edit className="h-3 w-3 text-blue-400" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteTransaction(transaction.id)}
                              className="h-8 w-8 p-0 border-red-500/50 hover:bg-red-500/20"
                            >
                              <Trash2 className="h-3 w-3 text-red-400" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {transactions.length === 0 && (
                      <div className="text-center py-12">
                        <div className="p-4 rounded-full bg-gray-700/30 border border-gray-600/30 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                          <Activity className="h-8 w-8 text-gray-500" />
                        </div>
                        <p className="text-gray-500">Nenhuma transação registrada</p>
                        <p className="text-sm text-gray-600 mt-2">Adicione sua primeira transação para começar</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Add Goal Form */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-purple-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                      <Target className="h-5 w-5 text-purple-400" />
                    </div>
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                      Nova Meta
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="goalName" className="text-gray-300">Nome da Meta</Label>
                    <Input
                      id="goalName"
                      placeholder="Ex: Viagem para Europa"
                      value={goalForm.name}
                      onChange={(e) => setGoalForm({...goalForm, name: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-purple-500/50 focus:ring-purple-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="targetAmount" className="text-gray-300">Valor Objetivo</Label>
                    <Input
                      id="targetAmount"
                      type="number"
                      placeholder="0,00"
                      value={goalForm.targetAmount}
                      onChange={(e) => setGoalForm({...goalForm, targetAmount: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-purple-500/50 focus:ring-purple-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deadline" className="text-gray-300">Prazo</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={goalForm.deadline}
                      onChange={(e) => setGoalForm({...goalForm, deadline: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white focus:border-purple-500/50 focus:ring-purple-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="goalCategory" className="text-gray-300">Categoria</Label>
                    <Select value={goalForm.category} onValueChange={(value) => setGoalForm({...goalForm, category: value})}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-purple-500/50 focus:ring-purple-500/20">
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {categories.map(category => (
                          <SelectItem key={category} value={category} className="text-white hover:bg-gray-700">
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    onClick={addGoal} 
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/25 transition-all duration-300"
                  >
                    <Target className="h-4 w-4 mr-2" />
                    Criar Meta
                  </Button>
                </CardContent>
              </Card>

              {/* Goals List */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-cyan-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
                      <Target className="h-5 w-5 text-cyan-400" />
                    </div>
                    <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      Metas Ativas
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6 max-h-96 overflow-y-auto custom-scrollbar">
                    {goals.map(goal => {
                      const progress = (goal.currentAmount / goal.targetAmount) * 100
                      const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                      
                      return (
                        <div key={goal.id} className="p-6 rounded-lg bg-gradient-to-r from-gray-700/30 to-gray-800/30 border border-gray-600/30 hover:border-cyan-500/30 transition-all duration-300 space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-2">
                              <h3 className="font-semibold text-lg text-white">{goal.name}</h3>
                              <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
                                {goal.category}
                              </Badge>
                            </div>
                            <div className="text-right">
                              <div className={`text-sm px-3 py-1 rounded-full ${
                                daysLeft > 30 
                                  ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                                  : daysLeft > 7 
                                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                              }`}>
                                {daysLeft > 0 ? `${daysLeft} dias` : 'Vencido'}
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex justify-between text-sm text-gray-300">
                              <span>R$ {goal.currentAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                              <span>R$ {goal.targetAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="relative">
                              <Progress value={progress} className="h-3 bg-gray-700" />
                              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full"></div>
                            </div>
                            <p className="text-sm text-center text-cyan-400 font-medium">
                              {progress.toFixed(1)}% concluído
                            </p>
                          </div>

                          <div className="flex gap-3">
                            <Input
                              type="number"
                              placeholder="Valor"
                              className="flex-1 bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:ring-cyan-500/20"
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  const input = e.target as HTMLInputElement
                                  addToGoal(goal.id, parseFloat(input.value) || 0)
                                  input.value = ''
                                }
                              }}
                            />
                            <Button
                              size="sm"
                              onClick={(e) => {
                                const input = (e.target as HTMLElement).parentElement?.querySelector('input') as HTMLInputElement
                                addToGoal(goal.id, parseFloat(input.value) || 0)
                                input.value = ''
                              }}
                              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 shadow-lg shadow-cyan-500/25"
                            >
                              <PlusCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                    {goals.length === 0 && (
                      <div className="text-center py-12">
                        <div className="p-4 rounded-full bg-gray-700/30 border border-gray-600/30 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                          <Target className="h-8 w-8 text-gray-500" />
                        </div>
                        <p className="text-gray-500">Nenhuma meta criada</p>
                        <p className="text-sm text-gray-600 mt-2">Defina suas metas financeiras para começar</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Enhanced Credit Cards Tab */}
          <TabsContent value="cards" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Add/Edit Credit Card Form */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-purple-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                      <CreditCard className="h-5 w-5 text-purple-400" />
                    </div>
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                      {editingCard ? 'Editar Cartão' : 'Novo Cartão'}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="cardName" className="text-gray-300">Nome do Cartão</Label>
                    <Input
                      id="cardName"
                      placeholder="Ex: Nubank Roxinho"
                      value={creditCardForm.name}
                      onChange={(e) => setCreditCardForm({...creditCardForm, name: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-purple-500/50 focus:ring-purple-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cardLimit" className="text-gray-300">Limite</Label>
                    <Input
                      id="cardLimit"
                      type="number"
                      placeholder="0,00"
                      value={creditCardForm.limit}
                      onChange={(e) => setCreditCardForm({...creditCardForm, limit: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-purple-500/50 focus:ring-purple-500/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dueDate" className="text-gray-300">Vencimento</Label>
                      <Input
                        id="dueDate"
                        type="number"
                        placeholder="Dia do mês"
                        min="1"
                        max="31"
                        value={creditCardForm.dueDate}
                        onChange={(e) => setCreditCardForm({...creditCardForm, dueDate: e.target.value})}
                        className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-purple-500/50 focus:ring-purple-500/20"
                    />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="closingDate" className="text-gray-300">Fechamento</Label>
                      <Input
                        id="closingDate"
                        type="number"
                        placeholder="Dia do mês"
                        min="1"
                        max="31"
                        value={creditCardForm.closingDate}
                        onChange={(e) => setCreditCardForm({...creditCardForm, closingDate: e.target.value})}
                        className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-purple-500/50 focus:ring-purple-500/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-300">Cor do Cartão</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {cardColors.map((color, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          className={`h-12 bg-gradient-to-r ${color} border-2 ${
                            creditCardForm.color === color ? 'border-white' : 'border-transparent'
                          }`}
                          onClick={() => setCreditCardForm({...creditCardForm, color})}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    {editingCard && (
                      <Button 
                        onClick={cancelCardEdit} 
                        variant="outline"
                        className="flex-1 border-gray-600 hover:border-red-500/50 hover:bg-red-500/10"
                      >
                        Cancelar
                      </Button>
                    )}
                    <Button 
                      onClick={editingCard ? updateCreditCard : addCreditCard} 
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/25 transition-all duration-300"
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      {editingCard ? 'Atualizar' : 'Adicionar'} Cartão
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Credit Cards List */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-cyan-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
                      <CreditCard className="h-5 w-5 text-cyan-400" />
                    </div>
                    <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      Meus Cartões
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6 max-h-96 overflow-y-auto custom-scrollbar">
                    {creditCards.map(card => {
                      const utilization = (card.currentUsed / card.limit) * 100
                      const available = card.limit - card.currentUsed
                      
                      return (
                        <div key={card.id} className={`p-6 rounded-xl bg-gradient-to-r ${card.color} relative overflow-hidden group`}>
                          <div className="absolute inset-0 bg-black/20"></div>
                          <div className="relative z-10 space-y-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="font-bold text-xl text-white">{card.name}</h3>
                                <p className="text-white/80 text-sm">
                                  Venc: {card.dueDate} | Fech: {card.closingDate}
                                </p>
                              </div>
                              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => editCreditCard(card)}
                                  className="h-8 w-8 p-0 border-white/30 hover:bg-white/20 text-white"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => deleteCreditCard(card.id)}
                                  className="h-8 w-8 p-0 border-red-300/50 hover:bg-red-500/20 text-red-300"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between text-white text-sm">
                                <span>Usado: R$ {card.currentUsed.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                <span>Disponível: R$ {available.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                              </div>
                              <Progress value={utilization} className="h-2 bg-white/20" />
                              <p className="text-center text-white text-sm font-medium">
                                {utilization.toFixed(1)}% utilizado
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-white/80 text-sm">Limite Total</p>
                              <p className="text-white text-2xl font-bold">
                                R$ {card.limit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                    {creditCards.length === 0 && (
                      <div className="text-center py-12">
                        <div className="p-4 rounded-full bg-gray-700/30 border border-gray-600/30 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                          <CreditCard className="h-8 w-8 text-gray-500" />
                        </div>
                        <p className="text-gray-500">Nenhum cartão cadastrado</p>
                        <p className="text-sm text-gray-600 mt-2">Adicione seus cartões para melhor controle</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Enhanced Bills Tab */}
          <TabsContent value="bills" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Add/Edit Bill Form */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-orange-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30">
                      <Receipt className="h-5 w-5 text-orange-400" />
                    </div>
                    <span className="bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                      {editingBill ? 'Editar Conta' : 'Nova Conta'}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="billType" className="text-gray-300">Tipo de Conta</Label>
                    <Select value={billForm.type} onValueChange={(value: 'regular' | 'financing' | 'credit_card') => setBillForm({...billForm, type: value})}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-orange-500/50 focus:ring-orange-500/20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="regular" className="text-white hover:bg-gray-700">Conta Regular</SelectItem>
                        <SelectItem value="financing" className="text-white hover:bg-gray-700">Financiamento</SelectItem>
                        <SelectItem value="credit_card" className="text-white hover:bg-gray-700">Fatura de Cartão</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="billName" className="text-gray-300">Nome da Conta</Label>
                    <Input
                      id="billName"
                      placeholder={
                        billForm.type === 'financing' ? 'Ex: Financiamento do Carro' :
                        billForm.type === 'credit_card' ? 'Ex: Fatura Nubank' :
                        'Ex: Conta de Luz'
                      }
                      value={billForm.name}
                      onChange={(e) => setBillForm({...billForm, name: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-orange-500/50 focus:ring-orange-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="billAmount" className="text-gray-300">
                      {billForm.type === 'financing' ? 'Valor da Parcela' : 'Valor'}
                    </Label>
                    <Input
                      id="billAmount"
                      type="number"
                      placeholder="0,00"
                      value={billForm.amount}
                      onChange={(e) => setBillForm({...billForm, amount: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-orange-500/50 focus:ring-orange-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="billDueDate" className="text-gray-300">Vencimento (dia do mês)</Label>
                    <Input
                      id="billDueDate"
                      type="number"
                      placeholder="Ex: 15"
                      min="1"
                      max="31"
                      value={billForm.dueDate}
                      onChange={(e) => setBillForm({...billForm, dueDate: e.target.value})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-orange-500/50 focus:ring-orange-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="billCategory" className="text-gray-300">Categoria</Label>
                    <Select value={billForm.category} onValueChange={(value) => setBillForm({...billForm, category: value})}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-orange-500/50 focus:ring-orange-500/20">
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {categories.map(category => (
                          <SelectItem key={category} value={category} className="text-white hover:bg-gray-700">
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {billForm.type === 'financing' && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="installments" className="text-gray-300">Parcelas</Label>
                          <Input
                            id="installments"
                            type="number"
                            placeholder="Ex: 24"
                            value={billForm.installments}
                            onChange={(e) => setBillForm({...billForm, installments: e.target.value})}
                            className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-orange-500/50 focus:ring-orange-500/20"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="interestRate" className="text-gray-300">Taxa (%)</Label>
                          <Input
                            id="interestRate"
                            type="number"
                            placeholder="Ex: 2.5"
                            step="0.1"
                            value={billForm.interestRate}
                            onChange={(e) => setBillForm({...billForm, interestRate: e.target.value})}
                            className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-orange-500/50 focus:ring-orange-500/20"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="originalAmount" className="text-gray-300">Valor Original</Label>
                        <Input
                          id="originalAmount"
                          type="number"
                          placeholder="0,00"
                          value={billForm.originalAmount}
                          onChange={(e) => setBillForm({...billForm, originalAmount: e.target.value})}
                          className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-orange-500/50 focus:ring-orange-500/20"
                        />
                      </div>
                    </>
                  )}

                  {billForm.type === 'credit_card' && (
                    <div className="space-y-2">
                      <Label htmlFor="creditCardSelect" className="text-gray-300">Cartão de Crédito</Label>
                      <Select value={billForm.creditCardId} onValueChange={(value) => setBillForm({...billForm, creditCardId: value})}>
                        <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-orange-500/50 focus:ring-orange-500/20">
                          <SelectValue placeholder="Selecione um cartão" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700">
                          {creditCards.map(card => (
                            <SelectItem key={card.id} value={card.id} className="text-white hover:bg-gray-700">
                              {card.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {billForm.type === 'regular' && (
                    <>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="isRecurring"
                          checked={billForm.isRecurring}
                          onCheckedChange={(checked) => setBillForm({...billForm, isRecurring: checked})}
                        />
                        <Label htmlFor="isRecurring" className="text-gray-300">Conta recorrente</Label>
                      </div>

                      {!billForm.isRecurring && (
                        <div className="space-y-2">
                          <Label htmlFor="duration" className="text-gray-300">Duração (meses)</Label>
                          <Input
                            id="duration"
                            type="number"
                            placeholder="Ex: 12"
                            value={billForm.duration}
                            onChange={(e) => setBillForm({...billForm, duration: e.target.value})}
                            className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-orange-500/50 focus:ring-orange-500/20"
                          />
                        </div>
                      )}
                    </>
                  )}

                  <div className="flex gap-3">
                    {editingBill && (
                      <Button 
                        onClick={cancelBillEdit} 
                        variant="outline"
                        className="flex-1 border-gray-600 hover:border-red-500/50 hover:bg-red-500/10"
                      >
                        Cancelar
                      </Button>
                    )}
                    <Button 
                      onClick={editingBill ? updateBill : addBill} 
                      className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg shadow-orange-500/25 transition-all duration-300"
                    >
                      <Receipt className="h-4 w-4 mr-2" />
                      {editingBill ? 'Atualizar' : 'Adicionar'} Conta
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Bills List */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-cyan-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
                      <Calendar className="h-5 w-5 text-cyan-400" />
                    </div>
                    <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      Contas do Mês
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
                    {bills.map(bill => {
                      const today = new Date().getDate()
                      const isUpcoming = bill.dueDate >= today && bill.dueDate <= today + 7
                      const isOverdue = bill.dueDate < today && !bill.isPaid
                      const relatedCard = bill.creditCardId ? creditCards.find(c => c.id === bill.creditCardId) : null
                      
                      return (
                        <div key={bill.id} className={`p-4 rounded-lg border transition-all duration-300 group ${
                          bill.isPaid 
                            ? 'bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30' 
                            : isOverdue
                              ? 'bg-gradient-to-r from-red-500/10 to-pink-500/10 border-red-500/30'
                              : isUpcoming
                                ? 'bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30'
                              : 'bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-gray-600/30'
                        }`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={`p-2 rounded-full ${
                                bill.isPaid 
                                  ? 'bg-green-500/20 border border-green-500/30' 
                                  : isOverdue
                                    ? 'bg-red-500/20 border border-red-500/30'
                                    : isUpcoming
                                      ? 'bg-yellow-500/20 border border-yellow-500/30'
                                      : 'bg-gray-500/20 border border-gray-500/30'
                              }`}>
                                {bill.type === 'financing' ? (
                                  <Calculator className={`h-4 w-4 ${
                                    bill.isPaid 
                                      ? 'text-green-400' 
                                      : isOverdue
                                        ? 'text-red-400'
                                        : isUpcoming
                                          ? 'text-yellow-400'
                                          : 'text-gray-400'
                                  }`} />
                                ) : bill.type === 'credit_card' ? (
                                  <CreditCard className={`h-4 w-4 ${
                                    bill.isPaid 
                                      ? 'text-green-400' 
                                      : isOverdue
                                        ? 'text-red-400'
                                        : isUpcoming
                                          ? 'text-yellow-400'
                                          : 'text-gray-400'
                                  }`} />
                                ) : (
                                  <Receipt className={`h-4 w-4 ${
                                    bill.isPaid 
                                      ? 'text-green-400' 
                                      : isOverdue
                                        ? 'text-red-400'
                                        : isUpcoming
                                          ? 'text-yellow-400'
                                          : 'text-gray-400'
                                  }`} />
                                )}
                              </div>
                              <div>
                                <h3 className="font-semibold text-white">{bill.name}</h3>
                                <div className="flex gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                                    {bill.category}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                                    Dia {bill.dueDate}
                                  </Badge>
                                  {bill.type === 'financing' && bill.installments && bill.currentInstallment && (
                                    <Badge variant="outline" className="text-xs border-blue-600 text-blue-400">
                                      {bill.currentInstallment}/{bill.installments}
                                    </Badge>
                                  )}
                                  {bill.type === 'credit_card' && relatedCard && (
                                    <Badge variant="outline" className="text-xs border-purple-600 text-purple-400">
                                      {relatedCard.name}
                                    </Badge>
                                  )}
                                  {!bill.isRecurring && bill.duration && (
                                    <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                                      {bill.duration} meses
                                    </Badge>
                                  )}
                                </div>
                                {bill.type === 'credit_card' && relatedCard && (
                                  <div className="mt-2">
                                    <div className="flex justify-between text-xs text-gray-400">
                                      <span>Limite usado: {((relatedCard.currentUsed / relatedCard.limit) * 100).toFixed(1)}%</span>
                                      <span>R$ {relatedCard.currentUsed.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                    </div>
                                    <Progress value={(relatedCard.currentUsed / relatedCard.limit) * 100} className="h-1 mt-1" />
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-3">
                              <div>
                                <p className="font-bold text-lg text-white">
                                  R$ {bill.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                                {bill.isPaid && bill.paymentDate && (
                                  <p className="text-sm text-green-400">
                                    Pago em {new Date(bill.paymentDate).toLocaleDateString('pt-BR')}
                                  </p>
                                )}
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => editBill(bill)}
                                  className="h-8 w-8 p-0 border-blue-500/50 hover:bg-blue-500/20"
                                >
                                  <Edit className="h-3 w-3 text-blue-400" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => deleteBill(bill.id)}
                                  className="h-8 w-8 p-0 border-red-500/50 hover:bg-red-500/20"
                                >
                                  <Trash2 className="h-3 w-3 text-red-400" />
                                </Button>
                                {!bill.isPaid && (
                                  <Button
                                    size="sm"
                                    onClick={() => payBill(bill)}
                                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg shadow-green-500/25"
                                  >
                                    Pagar
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                    {bills.length === 0 && (
                      <div className="text-center py-12">
                        <div className="p-4 rounded-full bg-gray-700/30 border border-gray-600/30 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                          <Receipt className="h-8 w-8 text-gray-500" />
                        </div>
                        <p className="text-gray-500">Nenhuma conta cadastrada</p>
                        <p className="text-sm text-gray-600 mt-2">Adicione suas contas fixas para melhor controle</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Enhanced Projections Tab */}
          <TabsContent value="projections" className="space-y-6">
            <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-blue-500/30 backdrop-blur-xl">
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                    <TrendingUp className="h-5 w-5 text-blue-400" />
                  </div>
                  <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                    Análise Preditiva Detalhada
                  </span>
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Projeções precisas considerando duração das contas e padrões reais
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="flex items-center gap-4">
                  <Label htmlFor="projectionMonths" className="text-gray-300">Período de Análise:</Label>
                  <Select value={projectionMonths} onValueChange={setProjectionMonths}>
                    <SelectTrigger className="w-40 bg-gray-800/50 border-gray-600/50 text-white focus:border-blue-500/50 focus:ring-blue-500/20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="3" className="text-white hover:bg-gray-700">3 meses</SelectItem>
                      <SelectItem value="6" className="text-white hover:bg-gray-700">6 meses</SelectItem>
                      <SelectItem value="12" className="text-white hover:bg-gray-700">1 ano</SelectItem>
                      <SelectItem value="24" className="text-white hover:bg-gray-700">2 anos</SelectItem>
                      <SelectItem value="36" className="text-white hover:bg-gray-700">3 anos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { title: "Receita Mensal", value: realMonthlyIncome, color: "from-green-400 to-emerald-400", bg: "from-green-500/10 to-emerald-500/10", border: "border-green-500/30" },
                    { title: "Gastos Fixos", value: monthlyBillsTotal, color: "from-red-400 to-pink-400", bg: "from-red-500/10 to-pink-500/10", border: "border-red-500/30" },
                    { title: "Gastos Variáveis", value: currentMonthExpenseActual, color: "from-orange-400 to-yellow-400", bg: "from-orange-500/10 to-yellow-500/10", border: "border-orange-500/30" },
                    { title: "Saldo Líquido", value: monthlyNet, color: monthlyNet >= 0 ? "from-blue-400 to-cyan-400" : "from-red-400 to-pink-400", bg: monthlyNet >= 0 ? "from-blue-500/10 to-cyan-500/10" : "from-red-500/10 to-pink-500/10", border: monthlyNet >= 0 ? "border-blue-500/30" : "border-red-500/30" }
                  ].map((stat, index) => (
                    <Card key={index} className={`bg-gradient-to-br ${stat.bg} border ${stat.border} backdrop-blur-xl`}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-300">{stat.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className={`text-xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                          {stat.value >= 0 ? '+' : ''}R$ {stat.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <Separator className="bg-gray-700" />

                {/* Detailed Monthly Projections */}
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold text-gray-200 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-400" />
                    Projeção Detalhada por Mês (Considerando Duração das Contas)
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto custom-scrollbar">
                    {projectionData.map((projection, index) => (
                      <Card key={index} className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 border border-gray-600/30 backdrop-blur-xl">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-cyan-400">
                            Mês {projection.month}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-green-400">Receita:</span>
                            <span className="text-white">R$ {projection.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-red-400">Gastos Fixos:</span>
                            <span className="text-white">R$ {projection.fixedExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-orange-400">Gastos Variáveis:</span>
                            <span className="text-white">R$ {projection.variableExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-400">Contas Ativas:</span>
                            <span className="text-white">{projection.activeBills}</span>
                          </div>
                          <div className="flex justify-between text-xs font-bold">
                            <span className={projection.net >= 0 ? 'text-blue-400' : 'text-red-400'}>Líquido:</span>
                            <span className={projection.net >= 0 ? 'text-blue-400' : 'text-red-400'}>
                              {projection.net >= 0 ? '+' : ''}R$ {projection.net.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <Separator className="bg-gray-600" />
                          <div className="flex justify-between text-sm font-bold">
                            <span className="text-cyan-400">Saldo:</span>
                            <span className={projection.balance >= 0 ? 'text-cyan-400' : 'text-red-400'}>
                              R$ {projection.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <Separator className="bg-gray-700" />

                {/* Final Projection Summary */}
                <div className="text-center space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-semibold text-gray-200">Resultado Final em {projectionMonths} meses</h3>
                    <p className="text-gray-400">Baseado em padrões reais e duração das contas</p>
                  </div>
                  
                  <div className="relative">
                    <div className="text-6xl font-bold mb-4">
                      <span className={`bg-gradient-to-r ${finalProjectedBalance >= 0 ? 'from-green-400 to-emerald-400' : 'from-red-400 to-pink-400'} bg-clip-text text-transparent`}>
                        R$ {finalProjectedBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-gray-400">
                      <span>{finalProjectedBalance >= currentBalance ? 'Crescimento' : 'Redução'} de</span>
                      <span className={`font-bold ${finalProjectedBalance >= currentBalance ? 'text-green-400' : 'text-red-400'}`}>
                        R$ {Math.abs(finalProjectedBalance - currentBalance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* Financial Insights */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/30 backdrop-blur-xl">
                      <CardHeader>
                        <CardTitle className="text-blue-400 text-lg">💰 Quando terei folga?</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {monthlyNet > 0 ? (
                          <div className="space-y-2">
                            <p className="text-white">
                              Você já tem uma folga mensal de <span className="font-bold text-green-400">
                                R$ {monthlyNet.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </span>
                            </p>
                            <p className="text-gray-300 text-sm">
                              Em 6 meses você terá R$ {(currentBalance + monthlyNet * 6).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} disponível
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-red-400">
                              Atualmente você tem um déficit mensal de R$ {Math.abs(monthlyNet).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </p>
                            <p className="text-gray-300 text-sm">
                              Reduza gastos em R$ {Math.abs(monthlyNet).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} para equilibrar
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 backdrop-blur-xl">
                      <CardHeader>
                        <CardTitle className="text-purple-400 text-lg">📈 Potencial de Crescimento</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <p className="text-white">
                            Taxa de crescimento mensal: <span className={`font-bold ${monthlyNet >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {((monthlyNet / Math.max(currentBalance, 1)) * 100).toFixed(1)}%
                            </span>
                          </p>
                          <p className="text-gray-300 text-sm">
                            {monthlyNet > 0 
                              ? `Em 1 ano você pode ter R$ ${(currentBalance + monthlyNet * 12).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                              : 'Foque em aumentar receitas ou reduzir gastos para crescer'
                            }
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {finalProjectedBalance < 0 && (
                    <div className="bg-gradient-to-r from-red-500/10 to-pink-500/10 border border-red-500/30 rounded-lg p-6 backdrop-blur-xl">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-full bg-red-500/20 border border-red-500/30">
                          <Shield className="h-5 w-5 text-red-400" />
                        </div>
                        <p className="text-red-400 font-bold text-lg">⚠️ Alerta Crítico do Sistema</p>
                      </div>
                      <p className="text-red-300 mb-4">
                        Projeção indica saldo negativo em {projectionMonths} meses. Ação imediata necessária!
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="bg-red-500/10 p-3 rounded border border-red-500/20">
                          <p className="text-red-300 font-medium">📉 Reduza gastos em:</p>
                          <p className="text-white">R$ {Math.abs(monthlyNet).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês</p>
                        </div>
                        <div className="bg-green-500/10 p-3 rounded border border-green-500/20">
                          <p className="text-green-300 font-medium">📈 Ou aumente receita em:</p>
                          <p className="text-white">R$ {Math.abs(monthlyNet).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Salary Configuration */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-green-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-green-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30">
                      <Building className="h-5 w-5 text-green-400" />
                    </div>
                    <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                      Configuração de Salário
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="salaryAmount" className="text-gray-300">Valor do Salário</Label>
                    <Input
                      id="salaryAmount"
                      type="number"
                      placeholder="0,00"
                      value={salaryConfig.amount}
                      onChange={(e) => setSalaryConfig({...salaryConfig, amount: parseFloat(e.target.value) || 0})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-green-500/50 focus:ring-green-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salaryFrequency" className="text-gray-300">Frequência</Label>
                    <Select value={salaryConfig.frequency} onValueChange={(value: 'monthly' | 'biweekly' | 'weekly') => setSalaryConfig({...salaryConfig, frequency: value})}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-600/50 text-white focus:border-green-500/50 focus:ring-green-500/20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="monthly" className="text-white hover:bg-gray-700">Mensal</SelectItem>
                        <SelectItem value="biweekly" className="text-white hover:bg-gray-700">Quinzenal</SelectItem>
                        <SelectItem value="weekly" className="text-white hover:bg-gray-700">Semanal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="payDay" className="text-gray-300">
                      {salaryConfig.frequency === 'monthly' ? 'Dia do Pagamento' : 
                       salaryConfig.frequency === 'biweekly' ? 'Dias do Pagamento (1-15)' : 
                       'Dia da Semana (1-7)'}
                    </Label>
                    <Input
                      id="payDay"
                      type="number"
                      placeholder={salaryConfig.frequency === 'monthly' ? "Ex: 5" : 
                                 salaryConfig.frequency === 'biweekly' ? "Ex: 5" : "Ex: 1 (Segunda)"}
                      min="1"
                      max={salaryConfig.frequency === 'monthly' ? "31" : 
                           salaryConfig.frequency === 'biweekly' ? "15" : "7"}
                      value={salaryConfig.payDay}
                      onChange={(e) => setSalaryConfig({...salaryConfig, payDay: parseInt(e.target.value) || 1})}
                      className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-green-500/50 focus:ring-green-500/20"
                    />
                  </div>

                  {salaryConfig.amount > 0 && (
                    <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <p className="text-green-400 font-medium">✓ Salário configurado com sucesso!</p>
                      <p className="text-green-300 text-sm mt-1">
                        R$ {salaryConfig.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} - 
                        {salaryConfig.frequency === 'monthly' ? ' Mensal' : 
                         salaryConfig.frequency === 'biweekly' ? ' Quinzenal' : ' Semanal'}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* System Overview */}
              <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-cyan-500/30 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
                      <Settings className="h-5 w-5 text-cyan-400" />
                    </div>
                    <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      Visão Geral do Sistema
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-lg">
                      <p className="text-blue-400 font-medium">Transações</p>
                      <p className="text-white text-2xl font-bold">{transactions.length}</p>
                    </div>
                    <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-lg">
                      <p className="text-purple-400 font-medium">Metas</p>
                      <p className="text-white text-2xl font-bold">{goals.length}</p>
                    </div>
                    <div className="p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg">
                      <p className="text-green-400 font-medium">Cartões</p>
                      <p className="text-white text-2xl font-bold">{creditCards.length}</p>
                    </div>
                    <div className="p-4 bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-lg">
                      <p className="text-orange-400 font-medium">Contas</p>
                      <p className="text-white text-2xl font-bold">{bills.length}</p>
                    </div>
                  </div>

                  <Separator className="bg-gray-700" />

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-300">Status do Sistema</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Utilização de Crédito</span>
                        <span className={`font-bold ${creditUtilization > 80 ? 'text-red-400' : creditUtilization > 50 ? 'text-yellow-400' : 'text-green-400'}`}>
                          {creditUtilization.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Contas Pendentes</span>
                        <span className={`font-bold ${unpaidBills.length > 0 ? 'text-red-400' : 'text-green-400'}`}>
                          {unpaidBills.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Metas Ativas</span>
                        <span className="font-bold text-cyan-400">{goals.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Saldo Líquido Mensal</span>
                        <span className={`font-bold ${monthlyNet >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {monthlyNet >= 0 ? '+' : ''}R$ {monthlyNet.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(55, 65, 81, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #06b6d4, #3b82f6);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #0891b2, #2563eb);
        }
      `}</style>
    </div>
  )
}
