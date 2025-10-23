import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { VoIPNumbersService } from '@/services/VoIPNumbersService';

interface IVoIPNumber {
    phone: string;
    country: string;
    provider: string;
    status: 'free' | 'allocated';
    allocatedToPropertyId?: string;
    lastInteractionTimestamp?: string;
    eventLog: {
        type: 'allocated' | 'deallocated' | 'created';
        timestamp: number;
        data?: Record<string, any>;
    }[];
}

const AdminPhoneNumbersScreen = () => {
    const [numbers, setNumbers] = useState<IVoIPNumber[]>([]);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newPhone, setNewPhone] = useState('');
    const [newCountry, setNewCountry] = useState('');
    const [newProvider, setNewProvider] = useState('');

    const fetchNumbers = async () => {
        const data = await VoIPNumbersService.getAll();
        setNumbers(data as IVoIPNumber[]);  
    };

    useEffect(() => {
        fetchNumbers();
    }, []);

    const handleAddNumber = () => {
        setIsAddDialogOpen(true);
    };

    const handleCreate = async () => {
        if (!newPhone || !newCountry || !newProvider) return;
        await VoIPNumbersService.create({ phone: newPhone, country: newCountry, provider: newProvider });
        setNewPhone('');
        setNewCountry('');
        setNewProvider('');
        setIsAddDialogOpen(false);
        fetchNumbers();
    };

    const handleRemove = async (phone: string) => {
        await VoIPNumbersService.delete(phone);
        fetchNumbers();
    };

    const handleDeallocate = async (phone: string) => {
        await VoIPNumbersService.deallocate(phone);
        fetchNumbers();
    };

    return (
        <div className="flex flex-col">
            <main className="flex-grow p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-semibold">Numere VoIP</h1>
                    <Button onClick={handleAddNumber} className="btn-primary">
                        <Plus className="w-4 h-4 mr-2" /> Adaugă număr
                    </Button>
                </div>

                <div className="border rounded-lg overflow-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Număr</TableHead>
                                <TableHead>Țară</TableHead>
                                <TableHead>Furnizor</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Ultimă interacțiune</TableHead>
                                <TableHead>Evenimente</TableHead>
                                <TableHead>Acțiuni</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {numbers.map((num) => (
                                <TableRow key={num.phone}>
                                    <TableCell>{num.phone}</TableCell>
                                    <TableCell>{num.country}</TableCell>
                                    <TableCell>{num.provider}</TableCell>
                                    <TableCell>{num.status}</TableCell>
                                    <TableCell>
                                        {num.lastInteractionTimestamp
                                            ? formatDistanceToNow(new Date(num.lastInteractionTimestamp), { addSuffix: true })
                                            : '-'}
                                    </TableCell>
                                    <TableCell>
                                        <TooltipProvider>
                                            <Tooltip delayDuration={0}>
                                                <TooltipTrigger className="underline text-sm text-blue-600 cursor-pointer">
                                                    Vezi
                                                </TooltipTrigger>
                                                <TooltipContent className="max-w-xs whitespace-pre-wrap" >
                                                    {num.eventLog.map((e, i) => (
                                                        <div key={i} className="mb-1">
                                                            <strong>{e.type}</strong> — {new Date(e.timestamp).toLocaleString()}
                                                        </div>
                                                    ))}
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    </TableCell>
                                    <TableCell className="flex gap-2">
                                        {num.status === 'allocated' && (
                                            <Button variant="outline" size="sm" onClick={() => handleDeallocate(num.phone)}>
                                                <XCircle className="w-4 h-4 mr-1" /> Deallocate
                                            </Button>
                                        )}
                                        {num.status === 'free' && (
                                            <Button variant="destructive" size="sm" onClick={() => handleRemove(num.phone)}>
                                                <Trash2 className="w-4 h-4 mr-1" /> Remove
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </main>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Adaugă număr nou</DialogTitle>
                    </DialogHeader>

                    <CreateVoIPNumberForm
                        onCreateSuccess={(created: IVoIPNumber) => {
                            setNumbers((prev) => [...prev, created]);
                            setIsAddDialogOpen(false);
                        }}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminPhoneNumbersScreen;

export const CreateVoIPNumberForm = ({ onCreateSuccess }: { onCreateSuccess: (created: IVoIPNumber) => void }) => {
    const [form, setForm] = useState({
        phone: '',
        country: '',
        provider: ''
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [field]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const created = await VoIPNumbersService.create({
                phone: form.phone.trim(),
                country: form.country,
                provider: form.provider
            });

            onCreateSuccess(created as IVoIPNumber);
            setForm({ phone: '', country: '', provider: '' });
        } catch (err: any) {
            console.error('Failed to create number:', err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-1">Număr de telefon</label>
                <input
                    type="text"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    className="w-full border rounded px-3 py-2 text-sm"
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Țară</label>
                <select
                    value={form.country}
                    onChange={handleChange('country')}
                    className="w-full border rounded px-3 py-2 text-sm"
                    required
                >
                    <option value="">Selectează țara</option>
                    <option value="RO">România</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Furnizor</label>
                <select
                    value={form.provider}
                    onChange={handleChange('provider')}
                    className="w-full border rounded px-3 py-2 text-sm"
                    required
                >
                    <option value="">Selectează furnizorul</option>
                    <option value="Twilio">Twilio</option>
                </select>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={loading}>
                    {loading ? 'Adaugă...' : 'Adaugă'}
                </Button>
            </div>
        </form>
    );
};