import logging
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.types import WebAppInfo, InlineKeyboardButton, InlineKeyboardMarkup
import asyncio
import os

logging.basicConfig(level=logging.INFO)

BOT_TOKEN = os.getenv('BOT_TOKEN', 'YOUR_BOT_TOKEN_HERE')
WEBAPP_URL = os.getenv('WEBAPP_URL', 'https://username.github.io/biblical-chronology/')

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

@dp.message(Command("start"))
async def cmd_start(message: types.Message):
    keyboard = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="⚔️ Начать игру", web_app=WebAppInfo(url=WEBAPP_URL))]
    ])
    await message.answer(
        "☥ *От Адама до Иисуса*\n\n"
        "Проверьте свои знания библейской хронологии!\n\n"
        "📜 *Правила:*\n"
        "• Расположите 30 событий в правильном порядке\n"
        "• У вас 5 жизней\n"
        "• Достигните уровня Библеиста!\n\n"
        "Нажмите кнопку, чтобы начать:",
        reply_markup=keyboard,
        parse_mode="Markdown"
    )

@dp.message(Command("help"))
async def cmd_help(message: types.Message):
    await message.answer(
        "📖 *Как играть:*\n\n"
        "1. Нажмите «Начать игру»\n"
        "2. Читайте подсказки к событиям\n"
        "3. Нажимайте на позицию на таймлайне\n"
        "4. Не ошибайтесь — у вас только 5 жизней!\n\n"
        "🏆 *Уровни:*\n"
        "• Адам и Ева (0-5)\n"
        "• Падший ангел (6-10)\n"
        "• Ангел (11-15)\n"
        "• Архангел (16-20)\n"
        "• Серафим и херувим (21-25)\n"
        "• Библеист (26-30)\n\n"
        "/start - начать игру",
        parse_mode="Markdown"
    )

async def main():
    if BOT_TOKEN == 'YOUR_BOT_TOKEN_HERE':
        print("⚠️  Замените BOT_TOKEN!")
        return
    print("✅ Бот запущен!")
    await bot.delete_webhook(drop_pending_updates=True)
    await dp.start_polling(bot)

if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n👋 Бот остановлен")
