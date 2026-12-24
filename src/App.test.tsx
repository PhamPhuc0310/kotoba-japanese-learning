// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, test, vi } from 'vitest';
import { App } from './App';

test('learns a flashcard and persists progress for the dashboard',async()=>{
  vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  vi.stubGlobal('scrollTo',vi.fn());
  const {container}=render(<MemoryRouter initialEntries={['/tu-vung']}><App/></MemoryRouter>);
  expect(await screen.findByRole('heading',{name:'Từ vựng'})).toBeVisible();
  fireEvent.click(container.querySelector('.flash-surface')!);
  expect(container.querySelector('.flash-surface')).toHaveClass('flipped');
  fireEvent.click(screen.getByRole('button',{name:/^Nhớ$/}));
  await waitFor(()=>expect(container.querySelector('.card-meta')).toHaveTextContent('2 /'));
  fireEvent.click(screen.getByRole('link',{name:'KOTOBA – Trang chủ'}));
  await screen.findByRole('heading',{name:/Chào/});
  expect(container.querySelector('.metric')).toHaveTextContent('1 /');
  vi.unstubAllGlobals();
});
