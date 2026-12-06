//+------------------------------------------------------------------+
//|                                                GoldHarvester.mq5 |
//|                                  Copyright 2026, Trading Bot AI  |
//|                                             https://www.mql5.com |
//+------------------------------------------------------------------+
#property copyright "Copyright 2026, Trading Bot AI"
#property link      "https://www.mql5.com"
#property version   "1.04"
#property strict

#include <Trade\Trade.mqh>
#include <Trade\PositionInfo.mqh>

CTrade          m_trade;
CPositionInfo   m_position;

input group "---- Core Settings ----"
input ulong    MagicNumber       = 888111;
input string   BotComment        = "GoldHarvester";

input group "---- Grid & Lot Parameters ----"
input double   InitialGridSpacePoints = 500.0;
input double   GridMultiplier         = 1.4;
input int      BlastedOrdersCount     = 1;

input group "---- Profit Settings ----"
input double   TargetProfitCurrency   = 1.5;

#define TOTAL_LEVELS 10
double LotSequence[TOTAL_LEVELS] = {0.1, 0.1, 0.2, 0.2, 0.3, 0.3, 0.4, 0.5, 0.11, 0.12};

datetime lastCloseTime = 0;

int OnInit()
{
   m_trade.SetExpertMagicNumber(MagicNumber);

   uint filling = (uint)SymbolInfoInteger(_Symbol, SYMBOL_FILLING_MODE);
   if((filling & SYMBOL_FILLING_FOK) != 0)      m_trade.SetTypeFilling(ORDER_FILLING_FOK);
   else if((filling & SYMBOL_FILLING_IOC) != 0) m_trade.SetTypeFilling(ORDER_FILLING_IOC);
   else                                         m_trade.SetTypeFilling(ORDER_FILLING_RETURN);

   if((ENUM_ACCOUNT_MARGIN_MODE)AccountInfoInteger(ACCOUNT_MARGIN_MODE) != ACCOUNT_MARGIN_MODE_RETAIL_HEDGING)
   {
      return(INIT_FAILED);
   }
   return(INIT_SUCCEEDED);
}

void OnDeinit(const int reason) {}

void OnTick()
{
   if(CheckAndCloseBasket())
   {
      lastCloseTime = TimeCurrent();
      return;
   }

   if(TimeCurrent() - lastCloseTime < 2) return;

   ManageGridLogic();
}

void ManageGridLogic()
{
   int totalBuys = 0;
   int totalSells = 0;
   double lowestBuyPrice = 999999.0;
   double highestSellPrice = 0.0;

   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      if(m_position.SelectByIndex(i))
      {
         if(m_position.Magic() == MagicNumber && m_position.Symbol() == _Symbol)
         {
            if(m_position.PositionType() == POSITION_TYPE_BUY)
            {
               totalBuys++;
               if(m_position.PriceOpen() < lowestBuyPrice) lowestBuyPrice = m_position.PriceOpen();
            }
            else if(m_position.PositionType() == POSITION_TYPE_SELL)
            {
               totalSells++;
               if(m_position.PriceOpen() > highestSellPrice) highestSellPrice = m_position.PriceOpen();
            }
         }
      }
   }

   if(totalBuys == 0 && totalSells == 0)
   {
      OpenGridLevel(POSITION_TYPE_BUY, 0);
      return;
   }

   double currentBid = SymbolInfoDouble(_Symbol, SYMBOL_BID);
   double currentAsk = SymbolInfoDouble(_Symbol, SYMBOL_ASK);

   if(totalBuys > 0)
   {
      double requiredDistance = CalculateGridDistance(totalBuys);
      if(currentAsk <= (lowestBuyPrice - requiredDistance))
      {
         OpenGridLevel(POSITION_TYPE_BUY, totalBuys);
      }
   }

   if(totalSells > 0)
   {
      double requiredDistance = CalculateGridDistance(totalSells);
      if(currentBid >= (highestSellPrice + requiredDistance))
      {
         OpenGridLevel(POSITION_TYPE_SELL, totalSells);
      }
   }
}

double CalculateGridDistance(int currentLevel)
{
   double distance = InitialGridSpacePoints * _Point;
   for(int i = 1; i < currentLevel; i++)
   {
      distance *= GridMultiplier;
   }
   return distance;
}

void OpenGridLevel(ENUM_POSITION_TYPE type, int currentCount)
{
   int index = currentCount;
   if(index >= TOTAL_LEVELS) index = TOTAL_LEVELS - 1;

   double stepVolume = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_STEP);
   double lotSize = LotSequence[index];
   lotSize = MathRound(lotSize / stepVolume) * stepVolume;

   int loops = (currentCount >= 5) ? BlastedOrdersCount : 1;

   for(int i = 0; i < loops; i++)
   {
      if(type == POSITION_TYPE_BUY)
      {
         m_trade.Buy(lotSize, _Symbol, 0, 0, 0, BotComment);
      }
      else if(type == POSITION_TYPE_SELL)
      {
         m_trade.Sell(lotSize, _Symbol, 0, 0, 0, BotComment);
      }
   }
}

bool CheckAndCloseBasket()
{
   double totalProfit = 0.0;
   int managedPositionsCount = 0;

   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      if(m_position.SelectByIndex(i))
      {
         if(m_position.Magic() == MagicNumber && m_position.Symbol() == _Symbol)
         {
            totalProfit += m_position.Profit() + m_position.Swap() + m_position.Commission();
            managedPositionsCount++;
         }
      }
   }

   if(managedPositionsCount > 0 && totalProfit >= TargetProfitCurrency)
   {
      for(int i = PositionsTotal() - 1; i >= 0; i--)
      {
         if(m_position.SelectByIndex(i))
         {
            if(m_position.Magic() == MagicNumber && m_position.Symbol() == _Symbol)
            {
               m_trade.PositionClose(m_position.Ticket());
            }
         }
      }
      return true;
   }
   return false;
}
