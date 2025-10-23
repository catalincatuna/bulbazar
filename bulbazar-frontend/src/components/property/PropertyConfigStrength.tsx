import { Property } from "@/model/property";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export interface PropertyWarningWLink {
    message: string;
    link: string;
}

export default function PropertyConfigStrength(props: { strength: number, warnings: PropertyWarningWLink[], handleTabChange: (tab: string) => void }) {
    const { strength, warnings, handleTabChange } = props;

    const color = strength < 50 ? '[&>div]:bg-yellow-500' : strength < 75 ? '[&>div]:bg-blue-500' : '[&>div]:bg-green-500';
    const getBadgeVariant = (strength: number) => {
        if (strength < 50) return 'secondary'; // yellow
        if (strength < 75) return 'default';   // blue
        return 'success';                        // green
    };
    

    return (
        <div className="flex flex-col items-center justify-center space-y-1">
            <span className="text-xs text-gray-500 mb-1">Configuration Strength</span>
            <Progress value={strength} className={`w-full ${color}`} />
            <Badge variant={getBadgeVariant(strength)}>
                {strength}
            </Badge>
            <div className="flex flex-col items-center justify-center space-y-1">
            {warnings.map((warning, index) => (
            <div 
                key={index}
                className="group cursor-pointer w-full max-w-md"
                    onClick={() => {
                        const tabName = warning.link.split('/').pop();
                        if (tabName) {
                            handleTabChange(tabName);
                        }
                    }}
            >
            <div className="flex items-center gap-2 p-0 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 hover:border-amber-300 transition-all duration-200 group-hover:shadow-sm">
                <span className="text-amber-600 text-sm px-1">⚠️</span>
                <div className="flex-1">
                    <p className="text-amber-800 font-small group-hover:text-amber-900 text-xs">
                        {warning.message}
                    </p> 
                </div>
                <span className="text-amber-400 group-hover:text-amber-600 transition-colors px-1">
                    →
                </span>
             </div>
         </div>
        ))}
            </div>
        </div>
    )


}

export function PropertyConfigStrengthBadge(props: { strength: number, warnings: PropertyWarningWLink[], setActiveTab?: (tab: string) => void }) {
    const { strength, warnings, setActiveTab } = props;
    const navigate = useNavigate();

    const color = strength < 50 ? '[&>div]:bg-yellow-500' : strength < 75 ? '[&>div]:bg-blue-500' : '[&>div]:bg-green-500';
    const getBadgeVariant = (strength: number) => {
        if (strength < 50) return 'secondary'; // yellow
        if (strength < 75) return 'default';   // blue
        return 'success';                        // green
    };
        return (
        <div className="relative group">
            <Progress value={strength} className={`w-full ${color}`} />
            <Badge variant={getBadgeVariant(strength)}>
                {strength}
            </Badge>
                {/* Hover tooltip */}
                {warnings.length > 0 && (
                    <div className="absolute bottom-1/2 left-0 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto z-50">
                        <div className="bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg max-w-xs">
                            <div className="max-h-32 overflow-y-auto space-y-1 scrollbar-hide">
                            {warnings.map((warning, index) => (
                                <div 
                                    key={index}
                                    className="cursor-pointer hover:text-blue-300 transition-colors"
                                    onClick={() => {
                                        if (setActiveTab) {
                                            const tabName = warning.link.split('/').pop();
                                            if (tabName) {
                                                setActiveTab(tabName);
                                            }
                                        }
                                        navigate(warning.link);
                                    }}
                                >
                                    <p className="font-medium text-xs mt-2 leading-tight">{warning.message}</p>
                                </div>
                            ))}
                        </div>
                        {/* Arrow pointing down */}
                        <div className="absolute top-full left-4 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                    </div>
                </div>
            )}
        </div>
    )
}

export function CalculatePropertyConfigStrength(property: Property) {
    const warnings: PropertyWarningWLink[] = [];
    const id = property._id;
    let strength = 0;
    
    // Basics category (25% max)
    let basicsScore = 0;
    if (property.address !== undefined && property.address !== null && property.address.length > 0) {
        basicsScore += 10;
    } else {
        warnings.push({
            message: "Address is required",
            link: `/properties/${id}/details`
        });
    }
    // Cap basics at 25 points
    strength += Math.min(basicsScore, 25);

    // Rules category (25% max)
    if (property.rules) {
        const rules = property.rules;
        
        // Count filled string rules
        const stringRules = [rules.checkin, rules.checkout, rules.paymentOptions, rules.quiteHours];
        const filledStringRules = stringRules.filter(rule => rule && rule.trim() !== '').length;
        let rulesScore = filledStringRules * 5; // 5 points per filled rule
        
        // Count filled boolean rules with descriptions
        const booleanRules = [rules.smokingAllowed, rules.partiesAllowed, rules.petsAllowed];
        const filledBooleanRules = booleanRules.filter(rule => 
            rule.enabled && rule.description && rule.description.trim() !== ''
        ).length;
        rulesScore += filledBooleanRules * 8; // 8 points per boolean rule with description
        
        // Cap rules at 25 points
        strength += Math.min(rulesScore, 25);
        
        // Add warnings for missing rules
        if (filledStringRules < 4) {
            warnings.push({
                message: `${4 - filledStringRules} basic rules missing`,
                link: `/properties/${id}/rules`
            });
        }
        if (filledBooleanRules < 3) {
            warnings.push({
                message: `${3 - filledBooleanRules} detailed rules missing`,
                link: `/properties/${id}/rules`
            });
        }
    }

    // Facilities category (25% max)
    if (property.facilities) {
        const facilities = property.facilities;
        
        const filledFacilities = Object.entries(facilities).filter(([key, facility]) => 
            facility.enabled && facility.description && facility.description.trim() !== ''
        );
        
        const facilitiesCount = filledFacilities.length;
        let facilitiesScore = facilitiesCount * 5;
        
        // Cap facilities at 25 points
        strength += Math.min(facilitiesScore, 25);
        
        if (facilitiesCount < 10) {
            warnings.push({
                message: `${10 - facilitiesCount} facilities instructions missing`,
                link: `/properties/${id}/facilities`
            });
        }
    }

    // Instructions category (25% max)
    if (property.instructions && property.instructions.length > 0) {
        const instructionsCount = property.instructions.length;
        let instructionsScore = 0;
        
        if (instructionsCount === 1) {
            instructionsScore = 20; // 20% for 1 instruction
        } else if (instructionsCount > 1) {
            instructionsScore = 25; // 25% for more than 1 instruction
        }
        
        strength += instructionsScore;
        
        if (instructionsCount === 0) {
            warnings.push({
                message: "No custom instructions added",
                link: `/properties/${id}/instructions`
            });
        } else if (instructionsCount === 1) {
            warnings.push({
                message: "Only 1 instruction added - add more for full points",
                link: `/properties/${id}/instructions`
            });
        }
    } else {
        warnings.push({
            message: "No custom instructions added",
            link: `/properties/${id}/instructions`
        });
    }

    // Ensure total doesn't exceed 100
    return { strength: Math.min(strength, 100), warnings };
}
